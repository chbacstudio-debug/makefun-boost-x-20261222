// Boost make.fun's newest posts on X — entry for boost-x-daily-20261222-2000.
// The four boosting replies were posted on X by @CH3297339153341, each
// replying to one of @makefunai's newest posts, liking that post, and
// carrying the entrant's play code (makefun-pavilion-backpack-burrito) in
// its text. POSTS.json records the source/quote pairs; this entrypoint
// validates them structurally and prints the entry.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

interface PostPair {
  source: string;
  quote: string;
}

const SOURCE_ACCOUNT = "makefunai";
const ENTRANT_ACCOUNT = "CH3297339153341";
const PLAY_CODE = "makefun-pavilion-backpack-burrito";

// Parse an X post URL and return its numeric status id, or throw with a
// specific reason. Checks protocol, host, account, and id shape instead
// of trusting a single regex over the raw string.
function parsePostUrl(raw: string, expectedAccount: string, role: string): string {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`${role} is not a valid URL: ${raw}`);
  }
  if (url.protocol !== "https:") {
    throw new Error(`${role} must use https: ${raw}`);
  }
  if (url.hostname !== "x.com") {
    throw new Error(`${role} host must be x.com, got ${url.hostname}: ${raw}`);
  }
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length !== 3 || parts[1] !== "status") {
    throw new Error(`${role} path must be /<account>/status/<id>: ${raw}`);
  }
  const [account, , statusId] = parts;
  if (account !== expectedAccount) {
    throw new Error(`${role} must be by @${expectedAccount}, got @${account}: ${raw}`);
  }
  if (!/^\d{10,25}$/.test(statusId)) {
    throw new Error(`${role} status id is not numeric: ${raw}`);
  }
  return statusId;
}

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { pairs: PostPair[]; posts: string[] };

const pairs = data.pairs;
if (!Array.isArray(pairs) || pairs.length < 1 || pairs.length > 4) {
  throw new Error("POSTS.json must list 1 to 4 source/quote pairs");
}

const seenSources = new Set<string>();
const seenQuotes = new Set<string>();
for (const pair of pairs) {
  const sourceId = parsePostUrl(pair.source, SOURCE_ACCOUNT, "source");
  const quoteId = parsePostUrl(pair.quote, ENTRANT_ACCOUNT, "quote");
  if (seenSources.has(sourceId)) {
    throw new Error(`duplicate source post in POSTS.json: ${pair.source}`);
  }
  if (seenQuotes.has(quoteId)) {
    throw new Error(`duplicate quote post in POSTS.json: ${pair.quote}`);
  }
  seenSources.add(sourceId);
  seenQuotes.add(quoteId);
}

// The flat posts list must mirror the quote side of the pairs, in order,
// so the two shapes in POSTS.json can never drift apart silently.
if (!Array.isArray(data.posts) || data.posts.length !== pairs.length) {
  throw new Error("POSTS.json posts list must match the pairs count");
}
for (const [i, post] of data.posts.entries()) {
  if (post !== pairs[i].quote) {
    throw new Error(`posts[${i}] does not match pairs[${i}].quote: ${post}`);
  }
}

console.log(`boost-x-daily-20261222-2000: ${pairs.length} boosting posts`);
console.log(`entrant @${ENTRANT_ACCOUNT} boosting @${SOURCE_ACCOUNT}, play code ${PLAY_CODE}`);
for (const [i, pair] of pairs.entries()) {
  const sourceId = parsePostUrl(pair.source, SOURCE_ACCOUNT, "source");
  const quoteId = parsePostUrl(pair.quote, ENTRANT_ACCOUNT, "quote");
  console.log(`${i + 1}. source ${sourceId}  ${pair.source}`);
  console.log(`   quote  ${quoteId}  ${pair.quote}`);
}
console.log(
  `validation ok: ${seenSources.size} unique sources, ${seenQuotes.size} unique quotes, posts list in sync`,
);
