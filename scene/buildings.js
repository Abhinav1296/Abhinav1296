// What stands in the city: ordinary towers, buildings with a name on the roof, and the function that puts them on the grid.
// A box is [x, z, halfWidth, halfDepth, bottom, top, type, seed]; the types are listed in engine.js.
import { rnd, upload, grid, BX, TILES, setScreens } from './engine.js';
import * as screens from './screens.js';
import { PROJECT_TOP } from './layout.js';

const GLASS = 0, STONE = 1, BANDS = 2, FINS = 3, WORD = 5, STEEL = 6, LAMP = 7, BRONZE = 8, LIGHT = 9, SHOPS = 10, MACHINES = 11, PANEL = 12, ROUND = 16;
const WINDOW = .058, SIGN = .50;      // size of one lit window; height of the rooftop letters

// ---- an ordinary tower of height h around (cx,cz) ----
export function tower(h, hx, hz, cx = .5, cz = .5) {
  const s = rnd(), k = rnd(), b = [], add = (x, z, a, c, y0, y1, type, seed = s) => b.push([cx + x, cz + z, a, c, y0, y1, type, seed]);
  const facade = [GLASS, GLASS, STONE, BANDS, FINS][Math.floor(rnd() * 5)], base = h > .8 ? .13 : 0;
  if (base) add(0, 0, hx, hz, 0, base, SHOPS);
  const cornice = (a, c, y, type = STEEL) => add(0, 0, a + .010, c + .010, y - .012, y + .022, type);
  const roof = (a, c, y) => { // machines, a stair house, sometimes a water tank
    add((rnd() - .5) * a, (rnd() - .5) * c, a * (.22 + .2 * rnd()), c * (.22 + .2 * rnd()), y, y + .05 + .05 * rnd(), MACHINES);
    add((rnd() - .5) * a * 1.2, (rnd() - .5) * c * 1.2, a * .16, c * .22, y, y + .10 + .05 * rnd(), MACHINES, s + .3);
    if (rnd() < .3) { const r = .045, x = (rnd() - .5) * a, z = (rnd() - .5) * c; add(x, z, r, r, y + .03, y + .13, ROUND + MACHINES, s + .6); }
  };
  const mast = (y, l) => { add(0, 0, .010, .010, y, y + l, STEEL); add(0, 0, .016, .016, y + l, y + l + .03, LAMP); };
  if (h > 2.2 && k < .15) {                                   // round tower with a lit ring
    const r = Math.min(hx, hz) * .95; add(0, 0, r, r, base, h, ROUND + (facade == STONE ? BANDS : facade)); add(0, 0, r + .012, r + .012, h - .02, h + .02, ROUND + BRONZE); add(0, 0, r * .80, r * .80, h + .02, h + .07, ROUND + LIGHT); add(0, 0, r * .84, r * .84, h + .07, h + .17, ROUND + FINS); if (h > 3) mast(h + .17, .45);
  } else if (h > 1.9 && k < .34) {                            // two slabs around a dark core
    const u = h * (.80 + .1 * rnd()), v = rnd() < .5 ? 1 : -1; add(0, 0, hx * .34, hz * .8, base, h + .06, STEEL); add(-v * hx * .56, 0, hx * .42, hz * .94, base, h, GLASS); add(v * hx * .56, .03, hx * .40, hz * .82, base, u, facade, s + .17);
    add(-v * hx * .56, 0, hx * .42 + .008, hz * .94 + .008, h - .01, h + .02, BRONZE); add(v * hx * .56, .03, hx * .30, hz * .5, u, u + .08, MACHINES); if (h > 3.2) mast(h + .06, .55);
  } else if (h > 1.5 && k < .70) {                            // steps, a lit line at every step
    const n = h > 3 ? 3 : 2; let y = base, x = hx, z = hz;
    for (let i = 0; i < n; i++) { const e = i == n - 1 ? h : y + (h - y) * (.42 + .22 * rnd()); add(0, 0, x, z, y, e, facade); cornice(x, z, e, i == n - 1 ? BRONZE : STEEL); if (i < n - 1) add(0, 0, x * .86, z * .86, e + .022, e + .045, LIGHT); y = e; if (i < n - 1) { x *= .70 + .14 * rnd(); z *= .70 + .14 * rnd(); } }
    add(0, 0, x * .55, z * .55, h, h + .13, FINS); if (h > 2.7 && rnd() < .65) mast(h + .13, .35 + .45 * rnd());
  } else if (h > 1.7) {                                       // one shaft with a crown of light between dark posts
    const e = h - .22; add(0, 0, hx, hz, base, e, facade); cornice(hx, hz, e); add(0, 0, hx * .80, hz * .80, e + .02, h - .03, LIGHT);
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(i * hx * .88, j * hz * .88, .018, .018, e, h, STEEL); add(0, 0, hx * .97, hz * .97, h - .03, h, BRONZE); if (h > 3 && rnd() < .5) mast(h, .5);
  } else {                                                    // low house
    add(0, 0, hx, hz, base, h, facade); cornice(hx, hz, h, STONE); roof(hx, hz, h + .012);
    if (rnd() < .35) add(hx * .35, -hz * .3, hx * .5, hz * .5, h, h + .16 + .1 * rnd(), facade, s + .4);
  }
  return b;
}
export const small = () => .34 + .1 * rnd();                  // half width of an ordinary building

// ---- buildings with a name ----
// Each style draws one building around (0,0), front towards -z. base = height of the plain floors under the screen.
// box(x,z,halfWidth,halfDepth,bottom,top,type). screen(picture,x,z,halfWidth,halfDepth,bottom,top)
// Return {z, poles, from} if the sign should stand somewhere special.
const edge = (box, x, z, a, c, y, type = BRONZE) => box(x, z, a + .02, c + .02, y - .02, y + .025, type);
export const STYLES = {
  face({box, screen, base, top}) {
    box(0, .1, 1.5, .75, .15, base, STONE); edge(box, 0, .1, 1.5, .75, base); screen(screens.face, 0, .1, 1.22, .7, base, top); edge(box, 0, .1, 1.22, .7, top);
    for (const s of [-1, 1]) { box(s * 1.42, .2, .17, .55, base, top - .55, GLASS); edge(box, s * 1.42, .2, .17, .55, top - .55); box(s * 1.42, .2, .10, .40, top - .52, top - .45, LIGHT); box(s * 1.235, -.62, .015, .03, base, top, BRONZE); }
  },
  brain({box, screen, base, top}) {
    box(0, .1, 1.65, .8, .15, base, BANDS); edge(box, 0, .1, 1.65, .8, base); screen(screens.brain, 0, .1, 1.25, .7, base, top); edge(box, 0, .1, 1.25, .7, top);
    for (const s of [-1, 1]) { box(s * 1.25, .1, .42, .42, base, top - .12, ROUND + FINS); box(s * 1.25, .1, .44, .44, top - .14, top - .09, ROUND + BRONZE); box(s * 1.25, .1, .33, .33, top - .09, top - .02, ROUND + LIGHT); }
  },
  ecg({box, screen, base, top}) {
    box(0, .1, 1.8, .7, .15, base - .1, GLASS); edge(box, 0, .1, 1.8, .7, base - .1); screen(screens.ecg, 0, .1, 1.8, .62, base - .1, top); edge(box, 0, .1, 1.8, .62, top); for (const s of [-1, 1]) box(s * 1.815, -.50, .02, .04, .15, top, BRONZE);
  },
  sound({box, screen}) {
    box(0, .1, 1.8, .7, .15, .55, FINS); edge(box, 0, .1, 1.8, .7, .55); [1.9, 2.45, 2.95, 3.3, 2.9, 2.4, 2.0].forEach((h, k) => screen(screens.sound(k), (3 - k) * .5, .1, .19, .30, .55, h)); return {z: -.18, poles: [-1, 1], from: 1.9};
  },
  flowchart({box, screen, base, top}) {
    box(0, .1, 1.6, .8, .15, base, STONE); edge(box, 0, .1, 1.6, .8, base); screen(screens.flowchart, 0, .1, 1.4, .62, base, top); edge(box, 0, .1, 1.4, .62, top); box(0, .5, 1.62, .5, base, top - 1.1, GLASS); edge(box, 0, .5, 1.62, .5, top - 1.1);
  },
  page({box, screen, base, top}) {
    box(0, .05, 1.75, .85, .02, .16, STEEL); for (let k = 0; k < 9; k++) box((k - 4) * .40, -.68, .045, .045, .16, base - .1, ROUND + BRONZE); box(0, .2, 1.7, .6, .16, base - .1, BANDS); box(0, .05, 1.75, .85, base - .1, base + .02, BRONZE); screen(screens.page, 0, .2, 1.12, .6, base + .02, top); edge(box, 0, .2, 1.12, .6, top);
  },
  // office buildings, used for the companies
  steps({box, top}) {
    box(0, .1, 1.75, .85, .15, top * .42, STONE); edge(box, 0, .1, 1.75, .85, top * .42); box(.1, .15, 1.4, .68, top * .42 + .025, top * .42 + .06, LIGHT); box(.1, .15, 1.45, .7, top * .42 + .06, top * .74, STONE); edge(box, .1, .15, 1.45, .7, top * .74); box(.2, .2, 1.02, .53, top * .74 + .025, top * .74 + .06, LIGHT); box(.2, .2, 1.07, .55, top * .74 + .06, top, GLASS); edge(box, .2, .2, 1.07, .55, top); return {z: -.25};
  },
  drum({box, top}) {
    box(0, .1, 1.75, .8, .15, top * .5, BANDS); edge(box, 0, .1, 1.75, .8, top * .5); box(0, .15, .70, .70, top * .5 + .025, top * .5 + .07, ROUND + LIGHT); box(0, .15, .74, .74, top * .5 + .07, top, ROUND + FINS); box(0, .15, .76, .76, top - .02, top + .03, ROUND + BRONZE); return {z: -.25};
  },
  slab({box, top}) {
    box(0, .1, 1.7, .75, .15, .5, FINS); edge(box, 0, .1, 1.7, .75, .5); box(-.55, .1, .95, .62, .525, top, GLASS); edge(box, -.55, .1, .95, .62, top); box(.95, .15, .55, .55, .525, top * .8, BANDS); edge(box, .95, .15, .55, .55, top * .8); box(.95, .15, .4, .4, top * .8 + .025, top * .8 + .07, LIGHT); return {z: -.3};
  },
};
const SEEDS = {face: .13, brain: .30, ecg: .47, sound: .64, flowchart: .81, page: .98};

// mark: {style, x, z, word (row in setSigns), width (from setSigns), number + numberWidth (the same for the lit number, optional),
//        top (height, optional), base (optional), sign (letter height, optional)}
export function landmark(m, newScreen) {
  const boxes = [], s = SEEDS[m.style] ?? (.21 + m.word * .23), style = STYLES[m.style]; if (!style) throw Error(`unknown building "${m.style}", use one of: ${Object.keys(STYLES).join(', ')}`);
  const add = (cx, cz, hx, hz, a, b, type, seed = s) => boxes.push([m.x + cx, m.z + cz, hx, hz, a, b, type, seed]);
  const screen = (draw, cx, cz, hx, hz, a, b) => add(cx, cz, hx, hz, a, b, 4, newScreen(draw, Math.max(1, Math.floor(2 * hx / WINDOW + .5)), Math.max(1, Math.floor((b - a) / WINDOW + .5))));
  const base = m.base ?? .9, top = m.top ?? PROJECT_TOP[m.style] ?? 3; add(0, .1, 1.5, .72, 0, .15, SHOPS);
  const o = {z: -.42, poles: [-3, -2, -1, 0, 1, 2, 3], from: top, ...style({box: add, screen, base, top})}, n = Math.max(...o.poles), S = m.sign ?? SIGN, w = m.width * S / 2;
  if (m.plate != null) { add(0, o.z, w, .012, top + .10, top + .10 + S, PANEL, m.word); add(0, o.z + .035, w + .16, .02, top + .02, top + .16 + S, PANEL, m.plate); } else { add(0, o.z, w, .02, top + .10, top + .10 + S, WORD, m.word); add(0, o.z + .045, w + .14, .012, top + .02, top + .18 + S, STEEL); } add(0, o.z + .03, w + .14, .014, top + .02, top + .045, BRONZE); for (const k of o.poles) add(k * w / (n + .4), o.z + .04, .012, .012, o.from, top + .3, STEEL);
  if (m.number != null) { const h = m.numberHeight ?? .40, y = m.numberY ?? (m.style == 'sound' ? .13 : .30), z = m.style == 'sound' ? -.64 : m.style == 'page' ? -.86 : -.76; add(0, z, m.numberWidth * h / 2 + .06, .02, y, y + h, PANEL, m.number); }
  return boxes;
}

// Puts everything on the grid. fill(x,z,avenue) returns what stands on every other square; avenue is 0 on a street.
// Returns owner(x,z): the number of the mark standing on a square, or -1.
export function build(marks, fill) {
  const g = {}, own = {}, art = {}, key = (x, z) => x + ',' + ((z % grid.NZ) + grid.NZ) % grid.NZ; let tile = 0;
  marks.forEach((m, i) => landmark(m, (draw, cols, rows) => { if (tile >= TILES) throw Error('too many screens in one scene, the limit is ' + TILES); art[tile] = {draw, cols, rows}; return tile++; }).forEach(b => {
    for (let z = Math.floor(b[1] - b[3]); z <= Math.floor(b[1] + b[3] - 1e-6); z++) for (let x = Math.floor(b[0] - b[2]); x <= Math.floor(b[0] + b[2] - 1e-6); x++) { const k = key(x, z); (g[k] ??= []).push([b[0] - x, b[1] - z, ...b.slice(2)]); own[k] = i; }
  }));
  setScreens(art);
  upload((x, z) => {
    const f = fill(x, z, ((x % 5) + 5) % 5), k = g[key(x, z)];
    if (k) { if (k.length > BX) throw Error('too many boxes on one square: ' + k.length); return k; }
    for (const m of marks) if (Math.abs(x + .5 - m.x) < 2 && Math.abs((((z + .5 - m.z) % grid.NZ) + grid.NZ * 1.5) % grid.NZ - grid.NZ / 2) < 1.0) return null;
    return f;
  });
  return (x, z) => own[key(x, z)] ?? -1;
}
