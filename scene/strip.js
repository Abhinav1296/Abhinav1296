// The whole year as one long still picture. In the README the reader scrolls it from today back to a year ago.
// Every month is its own block of days with its name in solid gold in front of it. A day is a tower, taller on busier days;
// a day without contributions is a dark plate in the wet ground. Days come from data/contributions.json. Nothing here invents a number.
import { rnd, setSeed, setSigns, setWords, upload, frame, grid } from './engine.js';
import { small, tower } from './buildings.js';
import { SEED } from './projects.js';
import * as L from './layout.js';

let data, now = false, words;
export const init = d => { data = d; };
export const forget = () => { now = false; };
const STEEL = 6, LAMP = 7, BRONZE = 8, EMPTY = 13, DAY = 14, NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function world() {
  if (now) return; now = true; setSeed(SEED + 5); grid.NX = 170; grid.NZ = 200; setSigns(['']);
  const S = L.STRIP, days = data.days, cells = {}, months = []; let col = 0;
  // one column per week; a new month starts a new column after a gap of one
  const spots = days.map(([date, level]) => { const d = new Date(date + 'T00:00Z').getUTCDay(), m = date.slice(0, 7);
    if (months.at(-1)?.m !== m) { col += months.length ? 2 : 0; months.push({m, from: col}); } else if (d === 0) col++;
    months.at(-1).to = col; return [col, d, level]; });
  for (const [c, d, level] of spots) { // today is always at the same place, near the right end
    const seed = level * 100 + rnd() * 90, h = S.tall[level], b = [[.5, .5, .42, .42, 0, .05, EMPTY, seed % 100]];
    if (level) { b.push([.5, .5, .36, .36, .05, level > 2 ? h * .72 : h, DAY, seed]); if (level > 2) b.push([.5, .5, .38, .38, h * .72, h * .72 + .04, BRONZE, .3], [.5, .5, .27, .27, h * .72 + .04, h, DAY, seed]); if (level > 3) b.push([.5, .5, .012, .012, h, h + .6, STEEL, .4], [.5, .5, .02, .02, h + .6, h + .64, LAMP, .4]); }
    cells[`${S.right + col - c},${S.front + 6 - d}`] = b;
  }
  const named = months.map(m => ({...m, name: NAMES[m.m.slice(5) - 1]})), wide = setWords(named.map(m => ({text: m.name, weight: 800, space: .03})));
  words = named.map((m, i) => ({i, x: S.right + col - m.from + 1 - wide[i] * S.word / 2, z: S.front - S.ahead, y: 0, h: S.word, d: .2, on: 1, fits: wide[i] * S.word < m.to - m.from + 1.9})).filter(w => w.fits);
  upload((x, z) => {
    if (z >= 150) z -= 200; const q = rnd(), r = rnd(), hx = small(), hz = small(), c = cells[x + ',' + z]; if (c) return c;
    if (z < S.city || ((x % 5) + 5) % 5 == 0 || ((z % 10) + 10) % 10 == L.YEAR_CROSS) return null;
    const deep = Math.min(1, (z - S.city) / 30);
    return tower((.6 + 1.3 * q) * (1 - deep) + (2.2 + 4.2 * q + (r < .22 ? 3 + 3 * q : 0)) * deep, hx, hz);
  });
}

export const scenes = {
  'year-strip'(t, spp) { world(); const S = L.STRIP;
    return frame({...S.cam, sun: [0, S.cam.sy, 1], vig: 0, cross: L.YEAR_CROSS, plaza: [-100, 100, -60, S.city - 1], wet: 1, words, sec: 0, drive: 0, T: 0}, spp); },
};
