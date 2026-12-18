// Boost X entry validator for the 20261218-2000 edition.
// POSTS.json beside this file must hold {"posts": [...]} with 1-4 unique
// X status URLs. The program copies it to MAKEFUN_OUTPUT_DIR when set.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(parsed.posts)) throw new Error("POSTS.json: posts array required");
const posts: unknown[] = parsed.posts;
if (posts.length < 1 || posts.length > 4) throw new Error("POSTS.json: want 1-4 posts");
const statusUrl = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !statusUrl.test(post)) {
    throw new Error(`POSTS.json: bad status URL ${String(post)}`);
  }
  if (seen.has(post)) throw new Error(`POSTS.json: duplicate ${post}`);
  seen.add(post);
}
for (const post of posts) console.log(`post: ${post as string}`);
console.log(`OK: ${posts.length} unique post URLs validated.`);
const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outDir) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "POSTS.json"), raw);
}
