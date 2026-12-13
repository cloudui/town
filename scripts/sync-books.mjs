// Copies the published archive and the latest opening into src/content/books.json,
// which the Library panel shows as a shelf of books.
//   npm run books      (also runs automatically before every `npm run build`)
//
// It reads the blog's live archive, so drafts and unpublished posts never show up.
// If the blog can't be reached or its markup changes, the committed books.json is kept.

import fs from "node:fs";

const BLOG = "https://blog.echen.io/";
const OUT = new URL("../src/content/books.json", import.meta.url);
const ARCHIVE = new URL("archives/", BLOG);

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…" };
const text = (html = "") =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n] ?? m)
    .replace(/\s+/g, " ")
    .trim();

// Archive entries have one link around the whole article. Category links
// also use <article>, so only accept posts with a publication date.
export function parse(html) {
  const posts = new Map();
  for (const [article] of html.matchAll(/<article[\s>][\s\S]*?<\/article>/g)) {
    const path = article.match(/<a\b[^>]*?href=["']?([^"'\s>]+)/)?.[1];
    const title = text(article.match(/<h2[^>]*class=["']?article-title["']?[^>]*>([\s\S]*?)<\/h2>/)?.[1]);
    const date = text(article.match(/<time\b[^>]*>([\s\S]*?)<\/time>/)?.[1]);
    if (!title || !path || !date) continue;
    const url = new URL(path, BLOG);
    if (url.origin !== ARCHIVE.origin || !/^\/p\/[^/]+\/?$/.test(url.pathname)) continue;
    const href = url.origin + url.pathname.replace(/\/?$/, "/");
    posts.set(href, { title, date, href });
  }
  return [...posts.values()];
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
  const books = parse(await page(ARCHIVE));
  if (!books.length) throw new Error("no posts found in the page");
  const prev = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
  const latest = books[0];
  const saved = prev && JSON.parse(prev).find((b) => b.href === latest.href)?.opening;
  try {
    if (new URL(latest.href).origin !== new URL(BLOG).origin) throw new Error("external article");
    latest.opening = opening(await page(latest.href)) || saved;
  } catch (err) {
    console.warn(`books: couldn't load the opening (${err.message})`);
    latest.opening = saved;
  }
  const next = JSON.stringify(books, null, 2) + "\n";
  if (next !== prev) fs.writeFileSync(OUT, next);
  console.log(`books: ${books.length} posts from ${ARCHIVE}${next === prev ? " (no change)" : " (updated)"}`);
} catch (err) {
  console.warn(`books: couldn't sync from ${BLOG} (${err.message}); keeping the existing books.json`);
}
