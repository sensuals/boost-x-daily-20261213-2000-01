// Boost X Daily 14 Dec 2026 entry program.
// The entry itself is four quote posts on X; this program only hands the
// harness their addresses. It reads POSTS.json beside itself, checks the
// list holds 1-4 distinct X post addresses, and copies the file unchanged
// into the output directory.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir: string = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw: string = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed: { posts?: unknown } = JSON.parse(raw);

if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 post addresses");
}

const addressShape = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of parsed.posts) {
  if (typeof post !== "string" || !addressShape.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
}

if (new Set(parsed.posts).size !== parsed.posts.length) {
  throw new Error("POSTS.json lists the same post address twice");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(`boost-x: ${parsed.posts.length} post address(es) copied`);
