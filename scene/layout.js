// Where everything stands and where the cameras are. Pure numbers, no drawing.
// Used by the scenes (to draw) and by tools/lib/geo.mjs (to know where a visitor can point), so the two can never disagree.

// ---- the city with the name and the projects -------------------------------
// Slot order is the order of "projects" in content.json. [x, z] of each building. wide = computer, tall = phone.
export const PROJECT_SPOTS = { wide: [[8, 30], [3, 30], [-2, 30], [8, 17], [3, 17], [-2, 17]], tall: [[3, 38], [-2, 38], [3, 29], [-2, 29], [3, 20], [-2, 20]] };
export const PROJECT_TOP = { face: 3.75, brain: 3.55, ecg: 2.75, sound: 3.3, flowchart: 3.6, page: 3.45 };
export const CROSS = 5;                 // a cross street on every row that ends in 5
// The name: two words of solid letters, each `width` wide. y = height of the stone they stand on.
export const NAME = {
  wide: { x: 3, width: 25, first: { z: 48, y: 5.7, d: .8 }, last: { z: 44, y: 1.9, d: .65 }, plaza: [-14, 20, 36, 53] },
  tall: { x: .5, width: 15.6, first: { z: 50, y: 5.0, d: .6 }, last: { z: 47, y: 2.5, d: .45 }, plaza: [-10, 11, 43, 54] },
};
const light = { sx: .07, sy: .024, ex: 1.0, vg: .46, dawn: .55, city: 1 }, dusk = { ...light, dawn: .36, city: .5 };
export const FINAL = { x: 3, y: 11.2, z: -8, lx: 3, ly: 3.2, lz: 30, hf: .44, ...dusk };          // the opening film ends here and stands still
export const FINAL_TALL = { x: .5, y: 14, z: -7, lx: .5, ly: 3.0, lz: 32, hf: .243, ...dusk };
// one view per project, the end of its drone flight
export const HERO = [
  { x: 9.7, y: 3.0, z: 20.4, lx: 8.05, ly: 2.18, lz: 30 }, { x: 2.0, y: 3.9, z: 20.6, lx: 3, ly: 2.08, lz: 30 }, { x: -4.0, y: 1.7, z: 21.2, lx: -2.05, ly: 2.18, lz: 30 },
  { x: 8.3, y: 1.7, z: 7.6, lx: 8, ly: 2.18, lz: 17 }, { x: 3.9, y: 2.7, z: 7.5, lx: 3, ly: 2.18, lz: 17 }, { x: -2.9, y: 1.9, z: 7.6, lx: -2, ly: 2.18, lz: 17 },
].map(o => ({ ...o, hf: .47, ...light, sway: .75, bob: .16 }));

// The opening film, in seconds. `path` = [second, camera x, y, z, look x, y, z, hf]; the camera glides through these points.
export const FILM = {
  seconds: 18, first: 3.9, last: 5.5, projects: [7.2, 8.35, 9.5, 13.4, 12.25, 11.1],
  wide: [
    [0, 5.5, .75, -10.5, 5.3, 1.9, 8, .80], [1.1, 5.5, 1.5, -4.5, 5.0, 2.3, 16, .80], [2.3, 4.2, 4.3, 7, 3.4, 2.7, 32, .76], [3.8, 3, 1.35, 24.0, 3, 4.6, 46, .74], [7.0, 3, 1.75, 22.6, 3, 5.1, 46, .74],
    [8.3, 9.6, 2.5, 20.6, 7.7, 2.5, 31, .60], [9.45, 3.4, 2.9, 20.0, 2.9, 2.4, 31, .60], [10.6, -3.2, 2.3, 19.6, -1.8, 2.5, 31, .60],
    [12.1, -3.4, 2.4, 7.4, -1.8, 2.4, 17, .60], [13.25, 2.6, 2.9, 7.0, 3, 2.4, 17, .60], [14.4, 8.6, 3.0, 6.6, 7.8, 2.5, 17, .60], [17.5, 3, 11.2, -8, 3, 3.2, 30, .44], [18, 3, 11.2, -8, 3, 3.2, 30, .44],
  ],
  tallProjects: [7.2, 8.3, 9.6, 10.6, 12.0, 13.0],
  tall: [
    [0, .5, .75, -8.5, .5, 2.4, 10, .52], [1.1, .5, 1.6, -2, .5, 2.8, 18, .52], [2.3, .5, 4.4, 16, .5, 2.7, 40, .48], [3.8, .5, 1.3, 31.0, .5, 4.9, 48.5, .52], [7.0, .5, 1.6, 29.6, .5, 5.1, 48.5, .52],
    [8.2, 3.6, 2.5, 27.6, 2.7, 2.6, 39, .34], [9.3, -2.8, 2.6, 26.6, -1.8, 2.6, 39, .34], [10.6, 3.6, 2.6, 18.2, 2.7, 2.6, 30, .34], [11.7, -2.8, 2.6, 17.4, -1.8, 2.6, 30, .34],
    [13.0, 3.4, 2.7, 9.4, 2.7, 2.6, 20, .34], [14.2, -2.4, 2.9, 8.6, -1.8, 2.6, 20, .34], [17.5, .5, 14, -7, .5, 3.0, 32, .243], [18, .5, 14, -7, .5, 3.0, 32, .243],
  ],
};
export const HOP = 54;                  // frames of the flight from one project to the next, before its own loop

// ---- the street of projects -----------------------------------------------
// All six buildings side by side, `per` in a row, 5 apart. x0 = first building (left in the picture), x = the middle of the row.
export const STREET = {
  wide: { per: 3, x0: 8, x: 3, sign: .52, widest: 4.3, number: .42, lift: 0, cam: { y: .85, z: -9, ly: 1.72, hf: .835, x: [5.5, .5], sy: .06, ex: 1.05, vg: .3, dawn: .55, city: .8, mist: .012, glow: .2 } },
  phone: { per: 2, x0: 3, x: .5, sign: .62, widest: 4.4, number: .50, lift: 0, cam: { y: .85, z: -9, ly: 1.72, hf: .556, x: [.5], sy: .06, ex: 1.05, vg: .3, dawn: .55, city: .8, mist: .012, glow: .2 } },
};

// ---- the road of companies ------------------------------------------------
// Company i of n, oldest first. Computer: side by side along a road, time runs left to right. Phone: one behind the other, today at the back.
export const WORK = { seconds: 12, frames: 288 };
export const workSpot = (i, n, tall) => tall ? [i % 2 ? -2 : 3, 16 + 6 * i] : [3 + 5 * Math.floor(n / 2) - 5 * i, 7];
export const workArrives = (i, n) => 1.1 + i * 5.6 / Math.max(2, n - 1);       // second at which company i comes out of the ground
export function workPath(n, tall) {      // [second, camera x, y, z, look x, y, z, hf]
  const P = [...Array(n).keys()].map(i => workSpot(i, n, tall)), at = i => workArrives(i, n);
  if (!tall) { const mid = (P[0][0] + P[n - 1][0]) / 2, end = [mid, 2.6, -11.2, mid, 2.55, 7, .172 * (n + .62)], a = P[0][0];
    return [[0, a + 10.5, .85, 2.0, a - 1, 1.8, 9, .80], ...P.map(([x], i) => [at(i) + .9, x + 2.6, 1.7, -3.4, x - .3, 2.35, 7, .62]), [WORK.seconds - .9, ...end], [WORK.seconds, ...end]]; }
  const end = [.5, 6.6 + .5 * n, -4, .5, 1.0 + .6 * n, 21, .082 * n + .012];
  return [[0, 4.5, 1.0, 5, 2.4, 1.7, 16, .42], ...P.map(([x, z], i) => [at(i) + .9, .5 + (x - .5) * .35, 2.3 + 1.7 * i, z - 12, .5 + (x - .5) * .92, 1.5 + 1.0 * i, z, .34]), [WORK.seconds - .9, ...end], [WORK.seconds, ...end]];
}
export const TOOLS = { x: .5, y: 3.6, z: -9.5, lx: .5, ly: 2.55, lz: 5, hf: .62, sway: 1.7 };
export const TOOLS_TALL = { x: .5, y: 4.6, z: -12, lx: .5, ly: 3.3, lz: 8, hf: .235, sway: 1.3 };

// ---- the contribution year ------------------------------------------------
// Time runs left to right with a street every four weeks, Sunday at the back. Phones: the older half of the year stands behind the newer half.
export const DAY_HEIGHT = [0, .8, 1.75, 2.95, 4.4];      // by activity level 0 to 4
export const YEAR_FRONT = 24, YEAR_CROSS = 2;
export function daySpot(n, kind) {
  const w = Math.floor(n / 7), half = kind == 'tall' && w < 27, k = kind == 'tall' && !half ? w - 27 : w, x0 = kind == 'tall' ? 16 : 34;
  return [x0 - Math.floor(k / 4) * 5 - k % 4 - (kind == 'tall' ? 2 : 0), YEAR_FRONT + 6 - n % 7 + (half ? 20 : 0)];
}
export const YEAR_FILM = { seconds: 9, frames: 162, first: .3, days: 5.0, total: 5.9 };   // seconds: first day, how long the days take, when the total comes
export const YEAR = {
  // each row: second, camera x y z, look at x y z, zoom, and how much both follow the day that is rising
  wide: { x: 2, sign: 1.05, mist: .006, letters: { z: 36, y: 3.4, width: 64, max: 7 }, path: [
    [0, 5, 3.3, 13.5, -2, 1.3, 28, .72, 1], [2.4, 4.5, 3.8, 12.5, -2, 1.5, 28, .74, 1], [4.4, 3, 6.5, 6, -.5, 2.6, 28, .74, 1], [5.9, 2, 13, -12, 2, 6.0, 29, .74, .2], [7.6, 2, 17, -21, 2, 8.4, 30, .69, 0], [9, 2, 17, -21, 2, 8.4, 30, .69, 0]] },
  tall: { x: .5, sign: 1.25, mist: .008, letters: { z: 54, y: 3.0, width: 40, max: 7, calm: 9 }, path: [
    [0, 9, 8, 31, 5, 3.4, 48, .42, 0], [1.6, 2, 9, 28, 0, 3.4, 47, .42, 0], [3.0, 7, 10, 8, 3, 3.6, 29, .44, 0], [4.8, -4, 13, 2, -2, 4, 30, .43, 0], [6.4, .5, 22, -18, .5, 9, 36, .35, 0], [7.9, .5, 24, -22, .5, 10, 38, .335, 0], [9, .5, 24, -22, .5, 10, 38, .335, 0]] },
};
// the year as one long picture: where today and the front row are, how tall days and month names are, how far the names stand in front.
// broom + fan: every column of pixels looks from its own place, so that a picture this wide has no stretched ends
export const STRIP = { right: -35, front: 16, tall: [0, 1.7, 3.1, 4.9, 7.2], word: 1.4, ahead: 3.5, city: 40,
  cam: { pos: [2, 6, 0], look: [2, 6, 10], shift: [0, -.185], hf: 2.34, broom: 36, fan: [.25, .5], sy: .06, expo: 1.02, dawn: .48, city: .5, mist: .0035, glow: .22 } };

// ---- pictures: size and number of frames ----------------------------------
// frames/fps is the length. "still" is the frame shown to people who turned animations off.
const big = { w: 1400, h: 760, spp: 22, fps: 18 }, move = { ...big, spp: 18, fps: 30, frames: 36 }, six = f => Object.fromEntries([0, 1, 2, 3, 4, 5].map(f));
export const PICTURES = {
  opening: { scene: 'opening', ...big, fps: 24, frames: 432, still: 431 },
  'opening-phone': { scene: 'opening', ...big, w: 800, h: 960, fps: 24, frames: 432, still: 431 },
  ...six(k => [`hop${k}`, { scene: `hop${k}`, ...big, frames: HOP, still: 20 }]),
  ...six(k => [`loop${k}`, { scene: `loop${k}`, ...big, frames: 144, still: 0 }]),
  ...six(k => [`dive${k}`, { scene: `dive${k}`, ...move, still: 20 }]),
  ...Object.fromEntries([0, 1].map(r => [`street${r}`, { scene: `street-wide${r}`, w: 1560, h: 720, spp: 48, fps: 15, frames: 120, still: 0 }])),
  ...Object.fromEntries([0, 1, 2].map(r => [`street${r}-phone`, { scene: `street-phone${r}`, w: 900, h: 620, spp: 48, fps: 15, frames: 120, still: 0 }])),
  work: { scene: 'work', ...big, h: 600, fps: 24, frames: WORK.frames, still: WORK.frames - 1 },
  'work-phone': { scene: 'work', ...big, w: 800, h: 960, fps: 24, frames: WORK.frames, still: WORK.frames - 1 },
  year: { scene: 'year', ...big, h: 580, spp: 16, frames: YEAR_FILM.frames, still: YEAR_FILM.frames - 1 },
  'year-phone': { scene: 'year', ...big, w: 800, h: 960, spp: 16, frames: YEAR_FILM.frames, still: YEAR_FILM.frames - 1 },
  'year-strip': { scene: 'year-strip', w: 3900, h: 630, spp: 64, fps: 1, frames: 1, still: 0 },
  tools: { scene: 'tools', ...big, h: 700, frames: 144, still: 0 },
  'tools-phone': { scene: 'tools', ...big, w: 800, h: 960, frames: 144, still: 0 },
};


// ---- projection, for the hover areas --------------------------------------
export function project(cam, aspect, [px, py, pz], shiftX = 0) {
  const p = [cam.x + shiftX, cam.y, cam.z], n = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const f = n([cam.lx - p[0], cam.ly - p[1], cam.lz - p[2]]), r = n(x(f, [0, 1, 0])), u = x(r, f), d = [px - p[0], py - p[1], pz - p[2]], c = dot(d, f);
  return [50 + 50 * dot(d, r) / c / cam.hf, 50 - 50 * dot(d, u) / c / cam.hf * aspect];
}
