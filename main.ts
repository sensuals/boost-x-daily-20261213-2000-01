// Entry program for the 14 December Boost X bounty.
// The scored artefacts are the four quote posts themselves; this file
// simply validates their address list and hands a copy to the grader.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const payload = readFileSync(join(sourceDir, "POSTS.json"), "utf8");
const doc: unknown = JSON.parse(payload);
const posts =
  doc !== null && typeof doc === "object" && "posts" in doc
    ? (doc as { posts: unknown }).posts
    : undefined;

if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  throw new Error("expected a list of one to four post addresses");
}

const addressPattern =
  /^https:\/\/(?:x|twitter)\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
const seen = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string" || !addressPattern.test(entry)) {
    throw new Error(`bad post address: ${String(entry)}`);
  }
  if (seen.has(entry)) {
    throw new Error(`duplicate post address: ${entry}`);
  }
  seen.add(entry);
}

mkdirSync(targetDir, { recursive: true });
writeFileSync(join(targetDir, "POSTS.json"), payload);
console.log(`validated ${posts.length} quote post address(es), list copied`);
