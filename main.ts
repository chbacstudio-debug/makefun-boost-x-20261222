// Boost make.fun's newest posts on X — entry for boost-x-daily-20261222-2000.
// The four boosting replies were posted on X by @CH3297339153341, each
// replying to one of @makefunai's newest posts, liking that post, and
// carrying the entrant's play code in its text. POSTS.json records the
// source/quote pairs; this entrypoint validates and prints them.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

interface PostPair {
  source: string;
  quote: string;
}

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { pairs: PostPair[]; posts: string[] };

const pairs = data.pairs;
if (!Array.isArray(pairs) || pairs.length < 1 || pairs.length > 4) {
  throw new Error("POSTS.json must list 1 to 4 source/quote pairs");
}
const seen = new Set<string>();
for (const pair of pairs) {
  if (!/^https:\/\/x\.com\/makefunai\/status\/\d+$/.test(pair.source)) {
    throw new Error(`source is not a @makefunai post: ${pair.source}`);
  }
  if (!/^https:\/\/x\.com\/CH3297339153341\/status\/\d+$/.test(pair.quote)) {
    throw new Error(`quote is not an entrant post: ${pair.quote}`);
  }
  if (seen.has(pair.source) || seen.has(pair.quote)) {
    throw new Error(`duplicate post in POSTS.json: ${pair.quote}`);
  }
  seen.add(pair.source);
  seen.add(pair.quote);
}
console.log(`boost-x-daily-20261222-2000: ${pairs.length} boosting posts`);
for (const [i, pair] of pairs.entries()) {
  console.log(`${i + 1}. source ${pair.source}`);
  console.log(`   quote  ${pair.quote}`);
}
