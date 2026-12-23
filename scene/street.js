// The six projects side by side on a wet street at sunset, in rows of three (computer) or two (phone).
// The camera stands still and nothing crosses the gaps between the buildings, so tools/finish.mjs can cut a row into one picture per building.
import { rnd, setSeed, setSigns, setWords, frame, grid } from './engine.js';
import { build, small, tower } from './buildings.js';
import { SEED } from './projects.js';
import * as L from './layout.js';

let content, now = '';
export function init(c) { content = c; }
export const forget = () => { now = ''; };

function world(row, S) {
  const k = S.per + '/' + row; if (now === k) return; now = k; setSeed(SEED + 11 + row); grid.NX = 100; grid.NZ = 200; setWords([]);
  const P = content.projects.slice(row * S.per, (row + 1) * S.per), n = P.length, w = setSigns([...P.map(p => p.name), ...P.map(p => p.number || ' '), ' ']);
  const marks = P.map((p, i) => ({style: p.building, x: S.x0 - 5 * i, z: 0, word: i, plate: 2 * n, width: w[i], sign: Math.min(S.sign, S.widest / w[i]), top: L.PROJECT_TOP[p.building] + S.lift, ...(p.number && {number: n + i, numberWidth: w[n + i], numberHeight: S.number})}));
  build(marks, (x, z, a) => {
    if (z >= 150) z -= 200; const r = rnd(), q = rnd(), hx = small(), hz = small(), side = Math.abs(x + .5 - S.x);
    if (z < 2) return z > -2 && side > S.per * 2.5 + 2 ? tower(1.6 + 1.8 * q, hx, hz) : null;
    if (a == 0 || z % 10 == 5) return null;
    if (z < 14) return tower(.35 + .75 * q, hx, hz);
    return tower(z < 30 ? .8 + 1.5 * q + (r < .2 ? 1.6 * q : 0) : 1.4 + 2.6 * q + (r < .3 ? 2.6 + 3.2 * q : 0), hx, hz);
  });
}
function street(row, S, T, spp) {
  world(row, S); const c = S.cam, x = c.x[row % c.x.length];   // it looks straight down an avenue; the shift brings the row back to the middle
  return frame({pos: [x, c.y, c.z], look: [x, c.ly, 0], hf: c.hf, shift: [(x - S.x) / -c.z, 0], sun: [0, c.sy, 1], expo: c.ex, vig: c.vg, dawn: c.dawn, city: c.city, mist: c.mist, cross: 5, plaza: [-49, 49, -40, 2], sec: T * 8, drive: 0, T, glow: c.glow, wet: 1}, spp);
}
export const scenes = {};
for (const [kind, S] of Object.entries(L.STREET)) for (let row = 0; row < 6 / S.per; row++) scenes[`street-${kind}${row}`] = (t, spp) => street(row, S, t, spp);
