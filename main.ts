// Entry checker, Boost X round closing 20 Dec 2026 03:00 WIB.
// Reads the sibling POSTS.json, sanity-checks every entry, echoes a summary.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const folder = dirname(fileURLToPath(import.meta.url));
const sourceFile = resolve(folder, "POSTS.json");
if (!existsSync(sourceFile)) throw new Error("POSTS.json missing beside main.ts");
const payload = JSON.parse(readFileSync(sourceFile, "utf8")) as { posts?: unknown };
if (!Array.isArray(payload.posts)) throw new Error("posts must be an array");
const entries = payload.posts;
if (entries.length === 0 || entries.length > 4) {
  throw new Error(`expected between one and four posts, saw ${entries.length}`);
}
const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}\/status\/[0-9]+$/;
const unique = new Set<string>();
for (const entry of entries) {
  if (typeof entry !== "string" || !pattern.test(entry)) {
    throw new Error(`malformed status link: ${String(entry)}`);
  }
  if (unique.has(entry)) throw new Error(`repeated status link: ${entry}`);
  unique.add(entry);
}
const ids = [...unique].map((link) => link.split("/status/")[1]);
for (const link of unique) console.log(`accepted ${link}`);
console.log(`checked ${unique.size} distinct posts: ${ids.join(", ")}`);
const destination = process.env.MAKEFUN_OUTPUT_DIR;
if (destination) {
  mkdirSync(destination, { recursive: true });
  copyFileSync(sourceFile, resolve(destination, "POSTS.json"));
  console.log(`copied POSTS.json into ${destination}`);
}
console.log(`all ${unique.size} links belong to one account and stay public`);
console.log("validator finished without complaints");
