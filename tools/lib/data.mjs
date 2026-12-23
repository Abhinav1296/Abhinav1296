// Reads content.json and data/, and knows which picture depends on what.
import fs from 'node:fs';import path from 'node:path';import { createHash } from 'node:crypto';import { ROOT } from './server.mjs';import { PICTURES } from '../../scene/layout.js';
export const file = (...p) => path.join(ROOT, ...p);
export const read = (f, d) => fs.existsSync(file(f)) ? JSON.parse(fs.readFileSync(file(f), 'utf8')) : d;
export const write = (f, text) => { fs.mkdirSync(path.dirname(file(f)), { recursive: true }); fs.writeFileSync(file(f), text) };
export const content = read('content.json'), year = read('data/contributions.json'), repositories = read('data/repositories.json', []);
if (content.projects.length !== 6) throw Error('content.json: the city has exactly 6 featured projects, all others belong in the table');
if (content.work.length < 1 || content.work.length > 5) throw Error('content.json: the road has room for 1 to 5 companies');
if (content.tools.flatMap(t => t.items).length > 40) throw Error('content.json: there is room for 40 tools');

export const isYear = n => n.startsWith('year');
// what is written or drawn in a picture; when this changes the picture is out of date
const inside = n => isYear(n) ? [year.total, year.days] : /^work/.test(n) ? content.work.map(w => [w.company, w.when]) : /^tools/.test(n) ? content.tools.map(t => t.items) : [n.startsWith('opening') && content.name, content.projects.map(p => [p.name, p.building, p.number])];
export const mark = n => createHash('sha1').update(JSON.stringify([inside(n), PICTURES[n]])).digest('hex').slice(0, 12);
// frames also depend on the code that draws them
const code = fs.readdirSync(file('scene')).filter(f => /\.(js|frag|html)$/.test(f)).sort().map(f => fs.readFileSync(file('scene', f), 'utf8').replace(/\r/g, '')).join('\0');
export const stamp = n => createHash('sha1').update(code + mark(n)).digest('hex').slice(0, 12);
export const outOfDate = () => { const drawn = read('media/drawn.json', {}); return Object.keys(PICTURES).filter(n => drawn[n] !== mark(n)) };
// A row of the street is cut into one picture for each building: three in a row, on a phone two.
export const towers = n => { const phone = n.endsWith('-phone'), per = phone ? 2 : 3, row = +/\d/.exec(n)[0]; return Array.from({ length: per }, (_, i) => `tower${row * per + i}${phone ? '-phone' : ''}`) };
// which files in media/ come from a picture. The way to a building (hop) and the round about it (loop) are one film in the README: fly.
const readme = n => ['avif', 'webp', 'jpg'].map(e => `readme/${n}.${e}`), film = n => ['h264', 'av1'].map(e => `site/video/${n}.${e}.mp4`), still = n => `site/assets/${n}.jpg`;
export function outputs(n) {
  const [, kind, k] = /^(hop|loop|dive)(\d)$/.exec(n) || [];
  if (kind === 'hop') return [];
  if (kind === 'loop') return [...readme('fly' + k), ...film(n), still(n)];
  if (kind === 'dive') return [...film(n), ...film('rise' + k)];
  if (/^street/.test(n)) return towers(n).flatMap(readme);
  if (n === 'year-strip') return ['readme/year-strip.webp', 'site/assets/year-strip.webp'];
  return /^(work|tools)/.test(n) ? readme(n) : [...readme(n), ...film(n), still(n)];
}
export { PICTURES };
