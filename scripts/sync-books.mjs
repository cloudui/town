// Copies the newest published posts and the latest opening into src/content/books.json,
// which the Library panel shows as a shelf of books.
//   npm run books      (also runs automatically before every `npm run build`)
//
// It reads the blog's live front page, so drafts and unpublished posts never show up.
// If the blog can't be reached or its markup changes, the committed books.json is kept.

import fs from "node:fs";

const BLOG = "https://blog.echen.io/";
const OUT = new URL("../src/content/books.json", import.meta.url);
const COUNT = 5;

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…" };
const text = (html = "") =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n] ?? m)
    .replace(/\s+/g, " ")
    .trim();

/** Pull { title, desc, date, href } out of each <article> on the blog's front page. */
export function parse(html) {
  const books = [];
  for (const [article] of html.matchAll(/<article[\s>][\s\S]*?<\/article>/g)) {
    const head = article.match(/class="?article-title"?[^>]*>\s*<a[^>]*?href="?([^"\s>]+)"?[^>]*>([\s\S]*?)<\/a>/);
    if (!head) continue;
    const sub = article.match(/class="?article-subtitle"?[^>]*>([\s\S]*?)<\/h3>/);
    const time = article.match(/class="?article-time--published"?[^>]*>([\s\S]*?)<\/time>/);
    books.push({
      title: text(head[2]),
      desc: text(sub?.[1]),
      date: text(time?.[1]),
      href: new URL(head[1], BLOG).href,
    });
  }
  return books.filter((b) => b.title).slice(0, COUNT);
}

async function page(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// A very short opening ("Two days.") needs the sentence that follows it.
function opening(html) {
  const body = html.split(/<section\b[^>]*class="?article-content\b[^>]*>/i)[1];
  const first = body?.match(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/i);
  if (!first) return "";
  const sentences = new Intl.Segmenter("en", { granularity: "sentence" }).segment(text(first[1]));
  let excerpt = "";
  for (const { segment } of sentences) {
    excerpt += segment;
    if (excerpt.trim().length >= 18) break;
  }
  return excerpt.trim();
}

try {
  const books = parse(await page(BLOG));
  if (!books.length) throw new Error("no posts found in the page");
  const prev = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
  const latest = books[0];
  const saved = prev && JSON.parse(prev).find((b) => b.href === latest.href)?.opening;
  try {
    if (new URL(latest.href).origin !== new URL(BLOG).origin) throw new Error("external article");
    latest.opening = opening(await page(latest.href)) || saved || latest.desc;
  } catch (err) {
    console.warn(`books: couldn't load the opening (${err.message})`);
    latest.opening = saved || latest.desc;
  }
  const next = JSON.stringify(books, null, 2) + "\n";
  if (next !== prev) fs.writeFileSync(OUT, next);
  console.log(`books: ${books.length} posts from ${BLOG}${next === prev ? " (no change)" : " (updated)"}`);
} catch (err) {
  console.warn(`books: couldn't sync from ${BLOG} (${err.message}); keeping the existing books.json`);
}
