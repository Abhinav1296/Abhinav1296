// Where everything stands and where the cameras are. Pure numbers, no drawing.
// Used by the scenes (to draw) and by tools/geo.mjs (to know where a visitor can point), so the two can never disagree.

export const LOOP = 12;           // seconds in one loop of the big pictures

// ---- projects -------------------------------------------------------------
// Slot order is the order of "projects" in content.json. [x, z] of each building.
export const PROJECT_SPOTS = { wide: [[8, 31], [3, 31], [-2, 31], [8, 21], [3, 21], [-2, 21]], tall: [[3, 37], [-2, 37], [3, 29], [-2, 29], [3, 21], [-2, 21]] };
export const PROJECT_TOP = { face: 3.75, brain: 3.55, ecg: 2.75, sound: 3.3, flowchart: 3.6, page: 3.45 };
export const FLY_LENGTH = 28;
export const START = { x: .5, y: 2.75, z: -13, lx: .5, ly: 3.9, lz: -3, hf: .72, sx: .03, sy: .043, ex: .66, vg: .5 };
export const OVER = { x: 3, y: 11.85, z: 0, lx: 3, ly: 2.2, lz: 27, hf: .4446, sx: .10, sy: .09, ex: .8, vg: .4, sway: 1.5, bob: .35 };
export const OVER_TALL = { x: .5, y: 14.85, z: -3, lx: .5, ly: 1.7, lz: 27.5, hf: .235, sx: .10, sy: .09, ex: .8, vg: .4, sway: .9, bob: .35 };
export const CLOSE = [
  { x: 9.6, y: 3.1, z: 22.5, lx: 8.1, ly: 2.55, lz: 31 }, { x: 2.2, y: 4.7, z: 22.8, lx: 3, ly: 2.2, lz: 31 }, { x: -3.9, y: 1.65, z: 23.4, lx: -2.1, ly: 2.15, lz: 31 },
  { x: 8, y: 1.6, z: 12.8, lx: 8, ly: 2.3, lz: 21 }, { x: 3, y: 2.4, z: 12.6, lx: 3, ly: 2.35, lz: 21 }, { x: -2, y: 1.8, z: 12.6, lx: -2, ly: 2.3, lz: 21 },
].map(o => ({ ...o, hf: .456, sx: .10, sy: .09, ex: .8, vg: .4, sway: .5, bob: .1 }));

// ---- the contribution year ------------------------------------------------
export const DAY_HEIGHT = [0, .8, 1.75, 2.95, 4.4];      // by activity level 0 to 4
export const YEAR_FRONT = 24;
export const weekX = w => 34 - Math.floor(w / 4) * 5 - w % 4;   // time runs left to right on screen, a street every four weeks
export const dayZ = d => YEAR_FRONT + 6 - d;                  // Sunday at the back
export const YEAR = { x: -41, y: 3.3, z: 12.5, lx: -14, ly: 4.6, lz: 31, hf: .60, sx: .55, sy: .055, ex: .72, vg: .45, title: .30, nd: 60 };
export const YEAR_OVER = { x: -43, y: 9.4, z: 12.5, lx: -17.6, ly: 0, lz: 28.5, hf: .52, sx: .55, sy: .12, ex: .85, vg: .4, title: 0, nd: 60 };
export const YEAR_TALL = { ...YEAR, x: -45, y: 4.4, z: 23.5, lx: -15, ly: 7.5, lz: 29, hf: .40, sx: .9, title: .45 };
export const YEAR_OVER_TALL = { ...YEAR_OVER, x: -47.9, y: 12.2, z: 26.2, lx: -14.3, lz: 28.1, hf: .295, sx: .9 };

// ---- pictures: size and number of frames ----------------------------------
// frames/fps is the length. "still" is the frame shown to people who turned animations off.
const big = { w: 1400, h: 760, spp: 14, fps: 18 }, move = { w: 1400, h: 760, spp: 12, fps: 30, frames: 36 };
export const PICTURES = {
  flight: { scene: 'flight', ...big, frames: 216, still: 100 },
  overview: { scene: 'overview', ...big, frames: 144, still: 60 },
  year: { scene: 'year', ...big, frames: 216, still: 100 },
  'year-over': { scene: 'year-over', ...big, frames: 144, still: 60, months: 'wide' },
  'flight-phone': { scene: 'flight', ...big, w: 800, h: 960, frames: 216, still: 100 },
  'overview-phone': { scene: 'overview', ...big, w: 800, h: 1000, frames: 144, still: 60 },
  'year-phone': { scene: 'year', ...big, w: 800, h: 960, frames: 216, still: 100 },
  'year-over-phone': { scene: 'year-over', ...big, w: 800, h: 960, frames: 144, still: 60, months: 'tall' },
  work: { scene: 'work', ...big, h: 620, frames: 144, still: 60 },
  'work-phone': { scene: 'work', ...big, w: 800, h: 880, frames: 144, still: 60 },
  tools: { scene: 'tools', ...big, h: 620, frames: 144, still: 60 },
  'tools-phone': { scene: 'tools', ...big, w: 800, h: 880, frames: 144, still: 60 },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(k => [`close${k}`, { scene: `close${k}`, ...big, frames: 144, still: 90 }])),
  // camera moves, only used on the hover page
  lift: { scene: 'lift', ...move, still: 18 }, 'year-lift': { scene: 'year-lift', ...move, still: 18 },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(k => [`dive${k}`, { scene: `dive${k}`, ...move }])),
};

// ---- projection, for the hover areas --------------------------------------
export function project(cam, aspect, [px, py, pz], shiftX = 0) {
  const p = [cam.x + shiftX, cam.y, cam.z], n = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const f = n([cam.lx - p[0], cam.ly - p[1], cam.lz - p[2]]), r = n(x(f, [0, 1, 0])), u = x(r, f), d = [px - p[0], py - p[1], pz - p[2]], c = dot(d, f);
  return [50 + 50 * dot(d, r) / c / cam.hf, 50 - 50 * dot(d, u) / c / cam.hf * aspect];
}
