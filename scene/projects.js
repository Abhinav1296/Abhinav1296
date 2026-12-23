// The city with the name: the opening film, the view it ends on, and the drone flights to the six projects.
import { rnd, setSeed, setSigns, setWords, frame, grid } from './engine.js';
import { build, small, tower } from './buildings.js';
import * as L from './layout.js';

export const SEED = 23;           // change it for a different city around the projects
let content, now = '', owner, letters;
export function init(c) { content = c; }
export const forget = () => { now = ''; };
const TAU = 6.2831853;export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));const mod = (a, n) => ((a % n) + n) % n;
export const glide = u => u * u * u * (u * (u * 6 - 15) + 10);
export const mix = (A, B, e) => { const o = {}; for (const q in B) o[q] = typeof B[q] == 'number' && A[q] != null ? A[q] + (B[q] - A[q]) * e : B[q]; return o; };
const chance = (a, b, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };

// ---- the world ----
function world(tall) {
  const kind = tall ? 'tall' : 'wide'; if (now === kind) return; now = kind; setSeed(SEED); grid.NX = 100; grid.NZ = 200;
  const N = L.NAME[kind], [x0, x1, z0, z1] = N.plaza, spots = L.PROJECT_SPOTS[kind], P = content.projects, wide = setSigns([...P.map(p => p.name), ...P.map(p => p.number || ' ')]), [first, last] = content.name.toUpperCase().split(' ');
  const w = setWords([{text: first, weight: 800, space: .02}, {text: last, weight: 800, space: .035}]); letters = [N.first, N.last].map((q, i) => ({i, x: N.x, z: q.z, d: q.d, h: N.width / w[i], stone: q.y}));
  const marks = P.map((p, i) => ({style: p.building, x: spots[i][0], z: spots[i][1], word: i, width: wide[i], ...(p.number && {number: P.length + i, numberWidth: wide[P.length + i]})}));
  owner = build(marks, (x, z, a) => {
    const X = x + .5 - N.x, side = Math.abs(X), r = rnd(), q = rnd(), hx = small(), hz = small();
    if (z >= 170) z -= 200;
    for (const k of [0, 1]) { const s = letters[k], half = N.width / 2 + .7; if (Math.abs(z - s.z) < 1.01 && z >= s.z - 1 && z <= s.z && side < half + .5) return [[.5, .5, .5, .5, 0, s.stone - .12, k ? 1 : 3, .37], [.5, .5, .52, .52, s.stone - .12, s.stone, 8, .37]]; }
    if (x >= x0 && x < x1 && z >= z0 && z < z1) return null;
    if (a == 0 || mod(z, 10) == L.CROSS) return null;
    for (const [mx, mz] of spots) if (Math.abs(x + .5 - mx) < 2.4 && z < mz && z >= mz - 4) return null;       // free view of the building and its number
    if (z < 3) { const v = Math.abs(x + .5 - (tall ? .5 : 5.5)); return tower(v < 9 ? 2.1 + 2.3 * q : 1.2 + 2 * q, hx, hz); }  // these shoot up beside the first camera
    let h; const near = tall ? 6 : 9;
    if (z >= z1) h = side < N.width * .62 ? .8 + 1.7 * q + (z > z1 + 14 && r < .3 ? 2.2 * q : 0) : 1.2 + 2.6 * q + (r < .28 ? 2.6 + 2.5 * q : 0);
    else if (side > near + 1) h = 1 + 2.2 * q + (r < .34 ? 1.8 + 2.4 * q : 0);
    else h = .28 + .42 * q;
    return tower(h, hx, hz);
  });
}

// ---- how things come out of the ground ----
export const push = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 4) * (1 + 3.2 * u);                       // fast, then heavy
export const punch = u => u <= 0 ? 0 : u >= 1 ? 1 : u < .16 ? .10 * glide(u / .16) : .10 + .90 * push((u - .16) / .84); // the ground resists, then it breaks
function start(x, z, tall) { // second at which the building on this square starts to rise
  const m = owner(x, z); if (m >= 0) return (tall ? L.FILM.tallProjects : L.FILM.projects)[m];
  if (z >= 170) z -= 200; const X = Math.abs(x + .5 - L.NAME[tall ? 'tall' : 'wide'].x), j = chance(x, z);
  return z < 3 ? .02 + Math.max(0, z + 7) * .05 + j * .22 : clamp(.42 + (z - 3) * .034 + X * .010 + j * .5, 0, 3.4);
}
const letterY = (k, s) => { const q = letters[k], t = s - (k ? L.FILM.last : L.FILM.first), u = punch(t / 1.25); return -q.h - .05 + (q.h + .05 + q.stone) * u; };
function rise(s, tall) {
  if (s >= L.FILM.seconds - .5) return null;
  return (x, z, h) => {
    for (const k of [0, 1]) { const q = letters[k]; if (z >= q.z - 1 && z <= q.z && Math.abs(x + .5 - q.x) < L.NAME[tall ? 'tall' : 'wide'].width / 2 + 1.2) return [q.stone - Math.max(0, letterY(k, s)), 1]; }
    const t = s - start(x, z, tall), m = owner(x, z) >= 0, long = m ? 1.0 : .75 + .09 * h; return [(h + .1) * (1 - push(t / long)), clamp((t - (m ? .35 : .3)) / (m ? .7 : .9))];
  };
}

// ---- sparks: thrown up where the letters break through ----
function sparks(s) {
  return (c, place) => { c.lineCap = 'round';
    for (const q of letters) { const t0 = s - (q.i ? L.FILM.last : L.FILM.first) - .12, half = q.h * 0 + L.NAME[now].width / 2; if (t0 < 0 || t0 > 3.2) continue;
      for (let k = 0; k < 460; k++) { const a = chance(k, q.i, 1), b = chance(k, q.i, 2), e = chance(k, q.i, 3), g = chance(k, q.i, 4), t = t0 - .55 * g * g, life = .7 + 1.5 * e; if (t < 0 || t > life) continue;
        const at = t => { const drag = (1 - Math.exp(-1.1 * t)) / 1.1; return [q.x + (a * 2 - 1) * half + (b - .5) * 3.2 * drag, Math.max(.02, (4 + 7.5 * e * b) * drag - 2.3 * t * t), q.z - q.d - (.5 + 3.2 * g) * drag]; };
        const A = place(at(t)), B = place(at(Math.max(0, t - .035))); if (A[2] < .5) continue; const l = clamp((1 - t / life) * 1.6) * (.4 + .6 * a), w = Math.max(.7, c.canvas.width / 1400 * (14 + 22 * b) / A[2]);
        c.strokeStyle = `rgba(255,${Math.round(150 + 70 * l)},${Math.round(60 + 90 * l * l)},${l})`; c.lineWidth = w; c.beginPath(); c.moveTo(B[0], B[1]); c.lineTo(A[0] + .01, A[1]); c.stroke(); }
    }
  };
}

// ---- cameras ----
const view = (o, more) => ({pos: [o.x, o.y, o.z], look: [o.lx, o.ly, o.lz], hf: o.hf, sun: [o.sx, o.sy, 1], expo: o.ex, vig: o.vg, dawn: o.dawn, city: o.city, mist: .015, cross: L.CROSS, plaza: L.NAME[now].plaza, words: letters.map(q => ({i: q.i, x: q.x, z: q.z, y: q.stone, h: q.h, d: q.d, on: 1})), glow: .30, ...more});
// a smooth curve through points with times (each value of a row on its own)
export function through(path, s) {
  let i = 0; while (i < path.length - 2 && s > path[i + 1][0]) i++; const A = path[i], B = path[i + 1], Z = path[Math.max(0, i - 1)], C = path[Math.min(path.length - 1, i + 2)], d = B[0] - A[0], u = clamp((s - A[0]) / d), u2 = u * u, u3 = u2 * u;
  return A.map((a, k) => { const slope = (P, Q, R) => { if (P === Q || Q === R) return 0; const l = (Q[k] - P[k]) / (Q[0] - P[0]), r = (R[k] - Q[k]) / (R[0] - Q[0]); return l * r <= 0 ? 0 : 2 * l * r / (l + r); }, m0 = slope(Z, A, B), m1 = slope(A, B, C); return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * d * m0 + (3 * u2 - 2 * u3) * B[k] + (u3 - u2) * d * m1; });
}
function opening(t, spp, tall) { if (t >= 1 - 1e-6) spp *= 8;   // the last picture stays on screen: draw it very clean
  world(tall); const F = L.FILM, end = tall ? L.FINAL_TALL : L.FINAL, s = Math.min(F.seconds, t * F.seconds * 432 / 431), p = through(F[tall ? 'tall' : 'wide'], s).slice(1), hit = [F.first + .2, F.last + .2], N = L.NAME[now];
  let shake = 0; for (const h of hit) if (s > h) shake += Math.exp(-(s - h) * 2.6); for (const h of F[tall ? 'tallProjects' : 'projects']) if (s > h) shake += .16 * Math.exp(-(s - h) * 6);
  const n = (k, f) => (Math.sin(s * f * 7.1 + k * 3.7) + .6 * Math.sin(s * f * 12.7 + k * 9.1)) * shake * .055;
  const lerp = (a, b, u) => a + (b - a) * u, back = glide(clamp((s - 14.6) / 2.6)), sun = clamp((s - 3.6) / 3.2), burst = Math.exp(-Math.pow((s - 5.9) / 1.1, 2)), after = clamp((s - 4) / 2);
  const dust = []; for (const q of letters) { const u = s - hit[q.i]; if (u > -.1) dust.push({x: q.x, z: q.z - .6, r: 1.6 + 1.5 * (1 - Math.exp(-u * 1.6)), h: .7 + 1.9 * (1 - Math.exp(-u * 1.2)), n: 1.25 * clamp((u + .1) * 7) * Math.exp(-Math.max(0, u) * .85), w: N.width / 2}); }
  L.PROJECT_SPOTS[now].forEach(([x, z], i) => { const u = s - F[tall ? 'tallProjects' : 'projects'][i]; if (u > 0 && u < 4) dust.push({x, z: z - .5, r: .8 + .9 * (1 - Math.exp(-u * 2)), h: .35 + .4 * (1 - Math.exp(-u * 2)), n: .9 * clamp(u * 8) * Math.exp(-u * 1.5), w: 1.7}); });
  if (s < 3) for (const [z, d] of [[-3, .1], [1, .3], [8, .6]]) { const u = s - d; if (u > 0) dust.push({x: tall ? .5 : 5.5, z, r: 2.2 + .8 * u, h: .35 + .3 * u, n: .55 * clamp(u * 6) * Math.exp(-u * 1.3), w: 7}); }
  const crack = q => { const u = s - (q ? F.last : F.first); return u < -.7 ? 0 : u < .15 ? glide((u + .7) / .85) : Math.exp(-(u - .15) * 1.1); };
  return frame(view(end, {
    pos: [p[0] + n(1, 5), p[1] + n(2, 6), p[2] + n(3, 4)], look: [p[3] + n(4, 5) * 1.5, p[4] + n(5, 6) * 1.5, p[5]], hf: p[6], rise: rise(s, tall), words: letters.map(q => ({i: q.i, x: q.x, z: q.z, y: letterY(q.i, s), h: q.h, d: q.d, on: 1})),
    dust, wash: [Math.max(crack(0), crack(1)), clamp((s + .5) / 1.6)], glow: .30 * after + 1.1 * burst, dawn: lerp(.16 + (L.HERO[0].dawn - .16) * glide(sun), end.dawn, back), city: lerp(1, end.city, back), mist: .015 + .02 * (1 - after) + .02 * burst, sun: [end.sx, .012 + (end.sy - .012) * glide(clamp((s - 3.8) / 10)), 1],
    expo: end.ex * (1.12 - .12 * after), sec: s - F.seconds - 1.2, drive: s - F.seconds - 1.2, T: 2 + (s - F.seconds - 1.2) / 8, fade: clamp(s / .35 + .12), fx: s > F.first && s < F.last + 3.4 ? sparks(s) : null}), spp);
}
// one round of a project's own loop; at T = 0 the camera stands exactly on its view
const loop = (k, T) => { const o = L.HERO[k], a = TAU * T; return view(o, {pos: [o.x + o.sway * Math.sin(a), o.y + o.bob * (1 - Math.cos(a)), o.z], sec: T * 8, drive: T * 8, T}); };
function hop(k, i, spp) { // from the project before to this one, in an arc over the roofs
  const P = L.HERO[(k + L.HERO.length - 1) % L.HERO.length], o = L.HERO[k], u = glide((i + .5) / L.HOP), far = Math.hypot(P.x - o.x, P.z - o.z), q = mix(P, o, u), up = Math.sin(Math.PI * u) ** 1.5, sec = (i - L.HOP) / 18;
  return frame(view(q, {pos: [q.x, q.y + up * (.9 + far * .16), q.z - up * (1.2 + far * .14)], sec, drive: sec, T: sec / 8 + 1}), spp);
}
function dive(k, i, n, spp) { const sec = (i - n) / 30; return frame(view(mix(L.FINAL, L.HERO[k], glide((i + 1) / (n + 1))), {sec, drive: sec, T: sec / 8 + 1}), spp); }

export const scenes = {opening};
for (let k = 0; k < 6; k++) {
  scenes[`loop${k}`] = (t, spp) => { world(false); return frame(loop(k, t), spp); };
  scenes[`hop${k}`] = (t, spp) => { world(false); return hop(k, Math.round(t * L.HOP), spp); };
  scenes[`dive${k}`] = (t, spp) => { world(false); return dive(k, Math.round(t * 36), 36, spp); };
}
