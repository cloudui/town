// Refresh only the descriptions for Eric's hand-picked project shelf.
// A failed request leaves that project's last good description in place.
import fs from "node:fs";
import { links, panels } from "../src/content/site.js";

const out = new URL("../src/content/repos.json", import.meta.url);
const saved = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "{}";
const previous = JSON.parse(saved);
const { handle } = links.github;

async function description({ name }) {
  const path = `${handle}/${name}`;
  try {
    const response = await fetch(`https://api.github.com/repos/${path}`, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const repo = await response.json();
    if (repo.private !== false || repo.full_name !== path ||
        !(repo.description === null || typeof repo.description === "string")) {
      throw new Error("unexpected repository data");
    }
    // null is a valid response. The shelf uses the handwritten line in site.js.
    return [name, repo.description?.trim() || null];
  } catch (err) {
    console.warn(`repos: ${path} (${err.message}), keeping the saved description`);
    return [name, previous[name] ?? null];
  }
}

const entries = await Promise.all(panels.mall.projects.map(description));
const next = JSON.stringify(Object.fromEntries(entries), null, 2) + "\n";
if (next !== saved) fs.writeFileSync(out, next);
console.log(`repos: ${entries.length} projects from ${handle} (${next === saved ? "no change" : "updated"})`);
