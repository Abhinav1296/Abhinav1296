// The last twelve months: one tower per day, taller on busier days. Empty days are a dark tile in the ground.
// year:       a film. The days rise month by month, then the total comes out of the ground behind them. Phones get the year in two rows.
// year-strip: a very wide still picture. In the README the reader scrolls it back from today to a year ago.
// Days come from data/contributions.json. Nothing here invents a number.
import { rnd, setSeed, setSigns, setWords, upload, frame, grid } from './engine.js';
import { small, tower } from './buildings.js';
import { SEED, clamp, push, punch, through } from './projects.js';
import * as L from './layout.js';

let data, now = '', order, word, months, clock;
export const init = d => { data = d; };
export const forget = () => { now = ''; };
const STEEL = 6, LAMP = 7, BRONZE = 8, LIGHT = 9, PANEL = 12, EMPTY = 13, DAY = 14, ROUND = 16, NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function world(kind) {
  if (now === kind) return; now = kind; setSeed(SEED); grid.NX = 160; grid.NZ = 200;
  const Y = L.YEAR[kind], days = data.days, cells = {}; order = {};
  const put = (x, z, n, b) => { for (let i = Math.floor(x - b[2]); i <= Math.floor(x + b[2] - 1e-6); i++) { (cells[i + ',' + z] ??= []).push([x - i, ...b.slice(1)]); order[i + ',' + z] ??= n; } };
  // a sign where a month begins; a month that has less than two weeks left at either end gets none
  // quiet weeks pass quickly, busy weeks take their time: clock[w] is when week w begins, from 0 to 1
  const weeks = Math.ceil(days.length / 7), busy = Array.from({length: weeks}, (_, w) => .5 + days.slice(w * 7, w * 7 + 7).filter(d => d[1]).length), soft = busy.map((_, w) => { let a = 0, n = 0; for (let k = -3; k <= 3; k++) if (busy[w + k] != null) { a += busy[w + k] * (4 - Math.abs(k)); n += 4 - Math.abs(k); } return a / n; });
  clock = [0]; for (const b of soft) clock.push(clock.at(-1) + b); clock = clock.map(c => c / clock.at(-1));
  months = []; let last = days[0][0].slice(0, 7);
  for (let w = 1; w < weeks; w++) { const m = days[w * 7][0].slice(0, 7); if (m !== last) { last = m; if (w <= weeks - 2) months.push([w, NAMES[m.slice(5) - 1]]); } }
  const wide = setSigns([...NAMES]), S = Y.sign, total = `${data.total.toLocaleString('en-US')} CONTRIBUTIONS`;
  if (Y.letters) { const w = setWords([{text: total, weight: 800, space: .03}]), h = Math.min(Y.letters.max, Y.letters.width / w[0]); word = {i: 0, x: Y.x, z: Y.letters.z, d: .55, h, stone: Y.letters.y, half: w[0] * h / 2}; } else { setWords([]); word = null; }
  days.forEach(([, level], n) => {
    const [x, z] = L.daySpot(n, kind), key = x + ',' + z, seed = level * 100 + rnd() * 90, h = L.DAY_HEIGHT[level], b = [[.5, .5, .43, .43, 0, .05, EMPTY, seed % 100]]; order[key] = n;
    if (level) { b.push([.5, .5, .37, .37, .05, level > 2 ? h * .72 : h, DAY, seed]); if (level > 2) b.push([.5, .5, .39, .39, h * .72, h * .72 + .04, BRONZE, .3], [.5, .5, .28, .28, h * .72 + .04, h, DAY, seed]); if (level > 3) b.push([.5, .5, .012, .012, h, h + .5, STEEL, .4], [.5, .5, .02, .02, h + .5, h + .54, LAMP, .4]); }
    cells[key] = b;
  });
  for (const [w, name] of months) { const [x0, z0] = L.daySpot(w * 7 + 6, kind), i = NAMES.indexOf(name), half = wide[i] * S / 2 + S * .2, x = x0 + 1 - half, z = z0 - 2; // starts at the left edge of its first week
    put(x, z, w * 7, [0, .6, half, .03, .16, .16 + S, PANEL, i]); for (const s of [-1, 1]) put(x + s * half * .7, z, w * 7, [0, .65, .02, .02, 0, .16 + S, STEEL, .3]); }
  const zs = days.map((_, n) => L.daySpot(n, kind)[1]), front = Math.min(...zs), back = Math.max(...zs), xs = days.map((_, n) => L.daySpot(n, kind)[0]), x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1;
  // Phones: a roof or a lit floor that shows right above the total looks like an accent on a letter. seen() is where something behind
  // the word appears on the word. The first rows stay lower than the letters, and lit floors that show at the letters are switched off.
  const [, , cy, cz] = Y.path?.at(-1) || [], top = word && word.stone + word.h, seen = (y, z) => cy - (cy - y) * (word.z - cz) / (z + .5 - cz);
  const calm = (boxes, z) => {
    const high = Math.max(0, ...boxes.map(b => b[5])), room = cy - (cy - top + .25) * (z + .5 - cz) / (word.z - cz), f = z < word.z + Y.letters.calm ? Math.min(1, room / high) : 1;
    return boxes.map(([x, d, a, c, y0, y1, type, seed]) => [x, d, a, c, y0 * f, y1 * f, type % ROUND == LIGHT && seen(y1 * f, z) < top + 1 ? type - LIGHT : type, seed]);
  };
  upload((x, z) => {
    if (z >= 150) z -= 200; const q = rnd(), r = rnd(), hx = small(), hz = small(), c = cells[x + ',' + z]; if (c) return c;
    const street = ((x % 5) + 5) % 5 == 0 || ((z % 10) + 10) % 10 == L.YEAR_CROSS, in_ = x >= x0 && x <= x1;
    if (word && Math.abs(z - word.z + .5) < 1.01 && Math.abs(x + .5 - word.x) < word.half + 1) return [[.5, .5, .5, .5, 0, word.stone - .12, 3, .37], [.5, .5, .52, .52, word.stone - .12, word.stone, BRONZE, .37]];
    if (z < front || street) return null;
    if (in_ && z <= back + 1) return zs.includes(z) || zs.includes(z + 1) || zs.includes(z - 1) ? null : tower(.25 + .35 * q, hx, hz);
    if (word && in_ && z < word.z) return tower(.3 + .5 * q, hx, hz);
    if (kind == 'strip') return tower(.3 + .6 * q, hx, hz);
    const far = tower(in_ ? 1 + 2.2 * q + (r < .25 ? 2 * q : 0) : z < back + 2 ? .5 + 1.4 * q : .9 + 2.4 * q + (r < .3 ? 2 + 2 * q : 0), hx, hz);
    return kind == 'tall' && z > word.z ? calm(far, z) : far;
  });
}

const at = n => { const w = Math.min(clock.length - 2, Math.floor(n / 7)); return clock[w] + (clock[w + 1] - clock[w]) * (n / 7 - w); };       // when day n rises, 0 to 1
const week = c => { let w = 0; while (w < clock.length - 2 && clock[w + 1] < c) w++; return w + clamp((c - clock[w]) / (clock[w + 1] - clock[w])); };
const street = (s, kind) => { let a = 0; for (let k = -6; k <= 6; k++) { const w = week(clamp((s + k * .12 - L.YEAR_FILM.first) / L.YEAR_FILM.days)), i = Math.min(clock.length - 3, Math.floor(w)), x = n => L.daySpot(n * 7, kind)[0]; a += x(i) + (x(i + 1) - x(i)) * (w - i); } return a / 13; };       // where the camera is along the year

function year(t, spp, tall) {
  const kind = tall ? 'tall' : 'wide', F = L.YEAR_FILM, Y = L.YEAR[kind]; world(kind);
  const s = Math.min(F.seconds, t * F.seconds * F.frames / (F.frames - 1)), end = s >= F.seconds - 1e-6, p = through(Y.path, s).slice(1), u = punch((s - F.total) / 1.25);
  const y = word.stone - (word.h + word.stone + .05) * (1 - u), hit = s - F.total - .12, after = clamp((s - F.total) / 2), burst = hit > 0 ? Math.exp(-hit * 1.6) : 0, shake = hit > 0 ? Math.exp(-hit * 3.4) * .05 : 0, j = (k, f) => Math.sin(s * f * 7.1 + k * 3.7) * shake;
  const dust = hit > 0 ? [-.66, 0, .66].map(k => ({x: word.x + k * word.half, z: word.z - .8, r: 1.6 + 1.4 * (1 - Math.exp(-hit * 1.6)), h: .8 + 1.6 * (1 - Math.exp(-hit * 1.2)), n: 1.0 * clamp(hit * 7) * Math.exp(-hit), w: word.half * .36})) : [];
  const rise = end ? null : (x, z, h) => {
    if (Math.abs(z - word.z + .5) < 1.01 && Math.abs(x + .5 - word.x) < word.half + 1) return [word.stone - Math.max(0, y), 1];
    const n = order[x + ',' + z]; if (n == null) return [0, 1]; const v = (s - F.first - at(n) * F.days) / .62; return [(h + .06) * (1 - push(v)), clamp(v * 1.4 - .3)]; };
  const go = p[7] ? street(s, kind) * p[7] : 0; p[0] += go; p[3] += go;
  return frame({pos: [p[0] + j(1, 5), p[1] + j(2, 6), p[2]], look: [p[3], p[4] + j(3, 5), p[5]], hf: p[6], sun: [.10, .030, 1], expo: 1.02, vig: .42, dawn: .42, city: .75, mist: Y.mist, cross: L.YEAR_CROSS, plaza: [-80, 80, -90, L.YEAR_FRONT - 1],
    glow: .3 + .5 * burst, rise, dust, words: [{...word, y, on: 1}], sec: s - F.seconds, drive: s - F.seconds, T: s / 8, fade: clamp(s / .3 + .15)}, end ? spp * 6 : spp);
}

export const scenes = {
  year,
  'year-strip'(t, spp) { world('strip'); const Y = L.YEAR.strip;
    return frame({pos: Y.pos, look: Y.look, hf: Y.hf, broom: Y.broom, sun: [.10, .05, 1], expo: 1.05, vig: 0, dawn: .42, city: .7, mist: .002, cross: L.YEAR_CROSS, plaza: [-80, 80, -90, L.YEAR_FRONT - 1], glow: .22, sec: 0, drive: 0, T: 0}, spp); },
};
