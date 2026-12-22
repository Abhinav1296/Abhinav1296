// Reads content.json and data/, and knows which picture depends on what.
import fs from 'node:fs';import path from 'node:path';import { createHash } from 'node:crypto';import { ROOT } from './server.mjs';import { PICTURES } from '../../scene/layout.js';
export const file = (...p) => path.join(ROOT, ...p);
export const read = (f, d) => fs.existsSync(file(f)) ? JSON.parse(fs.readFileSync(file(f), 'utf8')) : d;
export const write = (f, text) => { fs.mkdirSync(path.dirname(file(f)), { recursive: true }); fs.writeFileSync(file(f), text) };
export const content = read('content.json'), year = read('data/contributions.json'), repositories = read('data/repositories.json', []);
if (content.projects.length !== 6 || content.work.length !== 3 || content.tools.length !== 3 || content.tools.some(t => t.items.length > 7)) throw Error('content.json: the city has room for exactly 6 projects, 3 companies and 3 rows of up to 7 tools');

export const isYear = n => n.startsWith('year');
// what is written or drawn in a picture; when this changes the picture is out of date
const inside = n => isYear(n) ? [year.total, year.days] : /^work/.test(n) ? content.work.map(w => w.company) : /^tools/.test(n) ? content.tools.map(t => t.items) : [n.startsWith('flight') && [content.name, content.role], content.projects.map(p => [p.name, p.building])];
export const mark = n => createHash('sha1').update(JSON.stringify([inside(n), PICTURES[n]])).digest('hex').slice(0, 12);
// frames also depend on the code that draws them
const code = fs.readdirSync(file('scene')).filter(f => /\.(js|frag|html)$/.test(f)).sort().map(f => fs.readFileSync(file('scene', f), 'utf8').replace(/\r/g, '')).join('\0');
export const stamp = n => createHash('sha1').update(code + mark(n)).digest('hex').slice(0, 12);
export const outOfDate = () => { const drawn = read('media/drawn.json', {}); return Object.keys(PICTURES).filter(n => drawn[n] !== mark(n)) };
export { PICTURES };
