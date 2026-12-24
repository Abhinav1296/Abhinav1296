// Lists the pictures that no longer match content.json or data/ (compared with media/drawn.json).
//   node tools/plan.mjs             names, one line
//   node tools/plan.mjs --github "" what the update workflow needs: the pictures and into how many parts to split the drawing. A list of names, or "all", overrides.
import fs from 'node:fs';import { outOfDate, PICTURES } from './lib/data.mjs';
const i = process.argv.indexOf('--github'), asked = i < 0 ? '' : (process.argv[i + 1] || '').trim();
const list = asked === 'all' ? Object.keys(PICTURES) : asked ? asked.split(/[\s,]+/) : outOfDate();
// a hop and its loop become one film, so both are needed
for (const n of [...list]) { const m = /^(hop|loop)(\d)$/.exec(n), other = m && (m[1] === 'hop' ? 'loop' : 'hop') + m[2]; if (other && !list.includes(other)) list.push(other) }
for (const n of list) if (!PICTURES[n]) throw Error(`no picture called "${n}". There are: ${Object.keys(PICTURES).join(', ')}`);
if (i < 0) console.log(list.join(' ') || 'every picture is up to date');
else {
  const frames = list.reduce((a, n) => a + PICTURES[n].frames, 0), n = Math.max(Math.min(20, Math.ceil(frames / 16)), Math.ceil(frames / 40));   // at most 20 parts, unless that gives one computer too much; never more than 40 frames for one, because it is stopped after 340 minutes
  fs.appendFileSync(process.env.GITHUB_OUTPUT || 1, `pictures=${list.join(' ')}\nparts=${n}\nshards=${JSON.stringify(Array.from({ length: n }, (_, k) => k + 1))}\n`);
}
