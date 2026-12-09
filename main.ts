// Your Cat's One-Line Review of Your Life Choices
// make.fun bounty: u-azazex-your-cat-s-one-line-review-of-your-life-101bca70
//
// The entry is a single line, written by the cat, reviewing its human's life
// choices: the career, the hours, the money, the relationship — all judged by
// feline priorities (naps, warmth, food, and who owns the keyboard).
// The program writes exactly that line to /output/entry.txt and then verifies
// its own output against the gate before exiting.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const REVIEW =
  "He gave up naps, sunlight and a warm lap for a job that emails him at midnight, then asks why I sleep on his keyboard. Two stars — the tuna is on time.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 199 characters,
// not only white space, on a single line.
const MAX_CHARS = 199;

function fail(message: string): never {
  console.error(`verification failed: ${message}`);
  process.exit(1);
}

function verify(text: string): void {
  if (text.length === 0) fail("review is empty");
  if (text.length > MAX_CHARS) {
    fail(`review is ${text.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (text.trim().length === 0) fail("review is only white space");
  if (text.includes("\n") || text.includes("\r")) {
    fail("review must be a single line");
  }
  // The review must carry its verdict: a star rating, so it reads as a
  // review and not just a complaint.
  if (!/stars?/i.test(text)) {
    fail('review never gives its star rating');
  }
  // No sloppy spacing: a review with double spaces reads as a typo.
  if (/  /.test(text) || text !== text.trim()) {
    fail("review has stray spacing");
  }
  // Valid UTF-8 round-trip (the em dash must survive byte-for-byte).
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    fail("review is not valid UTF-8");
  }
  // The joke must name the human's choices, not just the cat.
  for (const word of ["job", "keyboard"]) {
    if (!text.toLowerCase().includes(word)) {
      fail(`review lost its subject: missing "${word}"`);
    }
  }
}

function main(): void {
  // Stage 1 — author the line, then check it before it ever touches disk.
  verify(REVIEW);

  // Stage 2 — write exactly the line, no trailing newline, so the file's
  // character count is the line's character count.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, REVIEW, "utf8");

  // Stage 3 — read the file back and verify what actually landed on disk.
  const written = readFileSync(outPath, "utf8");
  if (written !== REVIEW) fail("written file differs from the review");
  verify(written);

  console.log(`wrote ${written.length} characters to ${outPath}`);
}

main();
