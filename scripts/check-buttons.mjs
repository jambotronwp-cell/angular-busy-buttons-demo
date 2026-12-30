// Keeps the rule alive: a button that sends a request must show it.
// Fails when a file that uses HttpClient has a <button (click)> without jtDo.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Without jtDo on purpose: this page shows how it was
const ALLOWED = new Set(['before.ts']);

const files = readdirSync('src/app', { recursive: true }).filter(file => /\.(ts|html)$/.test(file));
let bad = 0;
for (const file of files) {
  const text = readFileSync(join('src/app', file), 'utf8');
  if (ALLOWED.has(file) || !text.includes('inject(HttpClient)')) {
    continue;
  }
  for (const [tag] of text.matchAll(/<button\b[^>]*\(click\)[^>]*>/g)) {
    if (!/\bjtDo=/.test(tag)) {
      console.error(`${file}: a button without jtDo\n  ${tag}`);
      bad++;
    }
  }
}
console.log(bad ? `${bad} button(s) to fix` : 'All buttons that send a request show it');
process.exit(bad ? 1 : 0);
