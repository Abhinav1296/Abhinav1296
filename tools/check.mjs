// Checks that everything fits together before publishing.   node tools/check.mjs
import fs from 'node:fs';import { content as C, year, outOfDate, file, PICTURES } from './lib/data.mjs';import { MEDIA } from './build.mjs';
const bad = [], ok = (t, m) => { if (!t) bad.push(m) }, md = fs.readFileSync(file('README.md'), 'utf8');
const used = [...new Set([...md.matchAll(/(?:src|srcset)="([^"]+)"/g)].map(m => m[1]))];
for (const u of used) { ok(u.startsWith(MEDIA), 'picture from elsewhere: ' + u); const f = file('media/readme', u.slice(MEDIA.length)); if (!fs.existsSync(f)) bad.push('missing ' + u.slice(MEDIA.length)); else ok(fs.statSync(f).size < 9.9e6, `${u.slice(MEDIA.length)} is too big for GitHub (10 MB)`) }
for (const t of ['details', 'summary', 'picture', 'a']) ok((md.match(new RegExp(`<${t}[ >\n]`, 'g')) || []).length === (md.match(new RegExp(`</${t}>`, 'g')) || []).length, `<${t}> is not closed everywhere`);
ok(!/undefined|\[object|NaN/.test(md), 'README.md contains a broken value');ok(!/\{\{/.test(fs.readFileSync(file('build/site/index.html'), 'utf8')), 'the hover page has an unfilled place');
ok(!new Date(year.days[0][0]).getUTCDay() && year.days.length <= 371 && year.days.every((d, i) => !i || new Date(d[0]) - new Date(year.days[i - 1][0]) === 864e5), 'the contribution days are not one unbroken run from a Sunday');
for (const n of Object.keys(PICTURES).filter(n => !/^(work|tools)/.test(n))) for (const v of n.startsWith('dive') ? [n, n.replace('dive', 'rise')] : [n]) for (const e of ['h264', 'av1']) ok(fs.existsSync(file(`build/site/video/${v}.${e}.mp4`)), `missing film ${v}.${e}.mp4`);
const old = outOfDate();if (old.length) console.log('Out of date, will be redrawn by the update workflow: ' + old.join(' '));
console.log(bad.length ? 'PROBLEMS\n' + bad.join('\n') : `All good: ${used.length} pictures, ${C.projects.length} projects, ${year.days.length} days.`);process.exit(bad.length ? 1 : 0);
