// Ten seconds to locked — the entry program (Node 22, standard library only).
//
// It copies POST.json from the repository root to /output/POST.json, where the
// gate reads it. That is all the program has to do. The entry is the post
// itself: a 12.5-second video of the last ten seconds before a $100 make.fun
// bounty closes — entries landing, the scoreboard settling, the moment it
// locks — ending with make.fun's referral end card and the account's referral
// code (video.mp4 in this repository). The video is posted natively on X from
// a public account with make.fun / @makefunai and a play code in the post's
// text, POST.json names the post, and the house reads the post's views and
// interactions from X. Nothing this program writes about the post is scored.
//
// POST.json here holds a placeholder address: replace it with the real post's
// address before submitting (the gate refuses the placeholder as it stands).
//
// The program never reads process.cwd(): the repository is found through
// MAKEFUN_BOT_DIR, then /bot (the grader's read-only snapshot), then this
// file's own directory. Outside the grader's container, MAKEFUN_BOT_DIR and
// MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
// Prefer the grader's snapshot; fall back to this file's own directory so a
// local run without MAKEFUN_BOT_DIR still finds the repository's POST.json.
const botDir =
  process.env.MAKEFUN_BOT_DIR ??
  (existsSync('/bot/POST.json') ? '/bot' : here);
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
const postPath = join(botDir, 'POST.json');
// Fail loudly on a malformed POST.json instead of handing the gate a bad file.
let post;
try {
  post = JSON.parse(readFileSync(postPath, 'utf8'));
} catch (err) {
  console.error(`POST.json at ${postPath} is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
if (typeof post?.url !== 'string' || !post.url.startsWith('https://x.com/')) {
  console.error(`POST.json at ${postPath} carries no X post URL: ${JSON.stringify(post)}`);
  process.exit(1);
}
try {
  copyFileSync(postPath, join(out, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}
console.log('POST.json copied to', join(out, 'POST.json'));
