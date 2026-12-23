// Two shorter pictures.
// work:  a road from the first job to today. A line of light runs along it, and each company comes out of the ground where it arrives.
// tools: the names of the tools as lit signs on towers, seen from a drone that moves slowly sideways.
// Both follow content.json: companies (1 to 5) and tools (up to 40) can be added there without a change here.
import { rnd, setSeed, setSigns, setWords, upload, frame, grid } from './engine.js';
import { build, small, tower } from './buildings.js';
import { SEED, glide, clamp, push, through } from './projects.js';
import * as L from './layout.js';

let content, now = '', owner, road;
export function init(c) { content = c; }
export const forget = () => { now = ''; };
const OFFICES = [['steps', 4.3], ['slab', 3.5], ['drum', 3.3]], GLASS = 0, WORD = 5, STEEL = 6, BRONZE = 8, LIGHT = 9, PANEL = 12;

// ---- work ----
function workWorld(tall) {
  const k = 'work' + tall; if (now === k) return; now = k; setSeed(SEED + 4); grid.NX = 100; grid.NZ = 200; setWords([]);
  const jobs = [...content.work].reverse(), n = jobs.length, w = setSigns([...jobs.map(j => j.company), ...jobs.map(j => j.when), jobs[0].when.match(/\d{4}/)?.[0] ?? 'Start', 'Today']);
  road = jobs.map((_, i) => L.workSpot(i, n, tall));
  const marks = jobs.map((_, i) => { const [style, top] = OFFICES[(n - 1 - i) % 3], sign = tall ? .56 + .13 * i : .74; return {style, x: road[i][0], z: road[i][1], word: i, width: w[i], sign: Math.min(sign, 4.75 / w[i]), number: n + i, numberWidth: w[n + i], numberHeight: Math.min(.62, 3.5 / w[n + i]), numberY: tall ? .42 : .30, top: tall ? 2 + 1.25 * i : top}; });
  const post = (x, z, row) => { const h = .52, half = w[row] * h / 2 + .10; return [[.5, .5, half, .03, .42, .42 + h, PANEL, row], ...[-1, 1].map(s => [.5 + s * half * .7, .54, .016, .016, 0, .42 + h, STEEL, .3])]; };
  const x0 = road[0][0], x1 = road[n - 1][0];
  owner = build(marks, (x, z, a) => {
    if (z >= 150) z -= 200; const r = rnd(), q = rnd(), hx = small(), hz = small();
    if (!tall) {
      if (z == 4) return [[.5, .80, .5, .06, 0, .05, LIGHT, .4], ...(x == x0 + 3 ? post(x, z, 2 * n) : x == x1 - 4 ? post(x, z, 2 * n + 1) : [])];
      if (z < 6 && z > -16) return null;
      if (a == 0 || z % 10 == 5) return null;
      const far = x > x0 + 4 || x < x1 - 5;            // low behind the companies, so that they stand against the sky
      if (z < 9) return tower(far ? .8 + 1.5 * q : .5 + .5 * q, hx, hz);
      if (z < 24) return tower(far ? 1 + 2.2 * q + (r < .2 ? 1.8 * q : 0) : .5 + .8 * q, hx, hz);
      return tower(far || z > 60 ? 1.6 + 2.6 * q + (r < .3 ? 2 + 2.4 * q : 0) : 1 + 1.7 * q, hx, hz);
    }
    if (x == 0 && z > 4) return [[.5, .5, .035, .5, 0, .03, LIGHT, .4]];
    if (a == 0 || ((z % 10) + 10) % 10 == 9) return null;
    const side = Math.abs(x); if (side < 6 && z < road[n - 1][1]) return null;
    return tower(side < 6 ? 1.6 + 2.2 * q : .8 + 2.2 * q + (r < .3 ? 2.4 * q : 0), hx, hz);
  });
}
function work(t, spp, tall) {
  workWorld(tall);
  const F = L.WORK, n = road.length, s = Math.min(F.seconds, t * F.seconds * F.frames / (F.frames - 1)), end = s >= F.seconds - 1e-6, p = through(L.workPath(n, tall), s).slice(1), at = i => L.workArrives(i, n);
  // the head of the line of light: it reaches company i at the second at(i)
  let head = i => tall ? road[i][1] - 1 : road[i][0]; const dir = tall ? 1 : -1, stops = [[-.6, head(0) - dir * 14], ...road.map((_, i) => [at(i), head(i)]), [at(n - 1) + 2.4, head(n - 1) + dir * 60]], line = through(stops, Math.max(-.6, s))[1];
  const dust = road.map(([x, z], i) => { const u = s - at(i); return u > 0 && u < 4 ? {x, z: z - .5, r: .9 + .9 * (1 - Math.exp(-u * 2)), h: .4 + .5 * (1 - Math.exp(-u * 2)), n: 1.0 * clamp(u * 8) * Math.exp(-u * 1.3), w: 1.8} : null; }).filter(Boolean);
  let shake = 0; road.forEach((_, i) => { const u = s - at(i); if (u > 0) shake += Math.exp(-u * 4); }); const j = (k, f) => Math.sin(s * f * 7.1 + k * 3.7) * shake * .018;
  const rise = s > F.seconds - 1 ? null : (x, z, h) => {
    const m = owner(x, z); if (m >= 0) { const u = s - at(m); return [(h + .1) * (1 - push(u / 1.15)), clamp((u - .3) / .7)]; }
    if (tall ? x == 0 && z > 4 : z == 4) { const on = clamp(((line - (tall ? z : x)) * dir) * 1.2 + .5); return [h < .1 ? .06 * (1 - on) : (h + .1) * (1 - push(on)), on]; } return [0, 1]; };
  return frame({pos: [p[0] + j(1, 5), p[1] + j(2, 6), p[2]], look: [p[3], p[4] + j(3, 5), p[5]], hf: p[6], sun: [tall ? .10 : .16, .030, 1], expo: 1.02, vig: .42, dawn: .5, city: .9, mist: .016, cross: tall ? 9 : L.CROSS, plaza: tall ? [0, 0, 0, 0] : [-60, 60, -2, 4.6],
    glow: .3, rise, dust, sec: s - F.seconds, drive: s - F.seconds, T: s / 8, fade: clamp(s / .3 + .15)}, end ? spp * 6 : spp);
}

// ---- tools ----
function toolsWorld(tall) {
  const k = 'tools' + tall; if (now === k) return; now = k; setSeed(SEED + 9); grid.NX = 100; grid.NZ = 200; setWords([]);
  const names = content.tools.flatMap(g => g.items), w = setSigns(names), S = tall ? .42 : .46, cells = {}, put = (x, z, b) => { for (let i = Math.floor(x - b[2]); i <= Math.floor(x + b[2] - 1e-6); i++) (cells[i + ',' + z] ??= []).push([x - i, ...b.slice(1)]); };
  const per = tall ? 3 : 6, rows = []; for (let i = 0; i < names.length; i += per) rows.push(names.slice(i, i + per).map((_, j) => i + j));
  rows.forEach((row, r) => { // names in rows, one behind the other and higher; each on its own tower
    const z = 2 + r * 2, gap = tall ? .5 : .72, total = row.reduce((a, i) => a + w[i] * S + gap, -gap), lift = tall ? .86 : 1.16; let x = total / 2 + .5;
    for (const i of row) { const hw = w[i] * S / 2, cx = x - hw, h = .95 + r * lift + .30 * ((i * 7) % 5) / 5, seed = .1 + (i * .31) % .8, b = (hx, hz, y0, y1, type, dz = 0, sd = seed) => put(cx, z, [0, .5 + dz, hx, hz, y0, y1, type, sd]);
      b(hw + .10, .40, 0, .13, 10); b(hw + .10, .40, .13, h, [0, 1, 2, 3, 0][i % 5]); b(hw + .13, .43, h - .012, h + .03, BRONZE); b(hw + .02, .012, h + .03, h + .12 + S, STEEL, .06); b(hw + .06, .012, h + .06, h + .085, LIGHT, -.02); b(hw, .02, h + .10, h + .10 + S, WORD, 0, i);
      x -= w[i] * S + gap; } });
  const depth = 2 + rows.length * 2;
  upload((x, z) => { if (z >= 150) z -= 200; const q = rnd(), r = rnd(), hx = small(), hz = small(), c = cells[x + ',' + z]; if (c) return c; const a = ((x % 5) + 5) % 5, side = Math.abs(x + .5 - .5);
    if (z < 2 || a == 0 && z >= depth) return null; if (z < depth && side < (tall ? 4 : 11)) return z % 2 ? null : tower(.5 + .3 * q, hx, hz); return tower(z < depth ? .8 + 2.6 * q : 1.2 + 2.6 * q + (r < .25 ? 2.4 * q : 0), hx, hz); });
}
const TAU = 6.2831853;
export const scenes = {
  work,
  tools(T, spp, tall) { toolsWorld(tall); const o = tall ? L.TOOLS_TALL : L.TOOLS, a = TAU * T, dx = o.sway * Math.sin(a);
    return frame({pos: [o.x + dx, o.y + .25 * (1 - Math.cos(a)), o.z], look: [o.lx, o.ly, o.lz], hf: o.hf, sun: [.10, .026, 1], expo: 1.0, vig: .42, dawn: .42, city: .8, mist: .016, cross: 25, plaza: [-60, 60, -30, 2], glow: .3, sec: T * 8, drive: T * 8, T}, spp); },
};
