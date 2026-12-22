// Lists the pictures that no longer match content.json or data/ (compared with media/drawn.json).
//   node tools/plan.mjs             names, one line
//   node tools/plan.mjs --github "" what the update workflow needs: the pictures and how many computers to use. A list of names, or "all", overrides.
import fs from 'node:fs';import { outOfDate, PICTURES } from './lib/data.mjs';
const i = process.argv.indexOf('--github'), asked = i < 0 ? '' : (process.argv[i + 1] || '').trim();
const list = asked === 'all' ? Object.keys(PICTURES) : asked ? asked.split(/[\s,]+/) : outOfDate();
for (const n of list) if (!PICTURES[n]) throw Error(`no picture called "${n}". There are: ${Object.keys(PICTURES).join(', ')}`);
if (i < 0) console.log(list.join(' ') || 'every picture is up to date');
else {
  const frames = list.reduce((a, n) => a + PICTURES[n].frames, 0), n = Math.min(20, Math.ceil(frames / 30));
  fs.appendFileSync(process.env.GITHUB_OUTPUT || 1, `pictures=${list.join(' ')}\nparts=${n}\nshards=${JSON.stringify(Array.from({ length: n }, (_, k) => k + 1))}\n`);
}
