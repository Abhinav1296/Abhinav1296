// Where buildings and days are in the pictures, computed with the same camera that draws them.
// Used for the pointer areas of the web page and for the project bars of the README.
import * as L from '../../scene/layout.js';
const r1 = v => Math.round(v * 10) / 10, ratio = n => L.PICTURES[n].w / L.PICTURES[n].h;

// box around each project building, in percent: [left, top, right, bottom]
function landmarks(spots, projects, cam, aspect) {
  return spots.map(([x, z], k) => {
    const p = []; for (const dx of [-1.6, 1.6]) for (const y of [0, L.PROJECT_TOP[projects[k].building] + .65]) p.push(L.project(cam, aspect, [x + dx, y, z - .8]));
    return [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))].map(r1);
  });
}
// the last camera of the year film, the one that stays
function yearCamera(kind) { const [, x, y, z, lx, ly, lz, hf] = L.YEAR[kind].path.at(-1); return { x, y, z, lx, ly, lz, hf } }
// eight corners of each day's tower, in percent: four on the ground, four on the roof
function boxes(days, kind, aspect) {
  const cam = yearCamera(kind);
  return days.map(([, level], n) => {
    const [x, z] = L.daySpot(n, kind), f = level ? .37 : .43, h = level ? L.DAY_HEIGHT[level] : .06;
    return [0, h].flatMap(y => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => L.project(cam, aspect, [x + .5 + a * f, y, z + .5 + b * f]).map(r1)));
  });
}
// days from near to far, so the tower in front is found first
function nearest(days, kind) { const c = yearCamera(kind), d = n => { const [x, z] = L.daySpot(n, kind); return Math.hypot(x + .5 - c.x, z + .5 - c.z) }; return days.map((_, n) => n).sort((a, b) => d(a) - d(b)) }

// the building of project k in the first picture of its loop: middle x, middle y, width, as parts of the picture
const MIDDLE = { ecg: 1.8, sound: 2.0 };
export function inLoop(k, building) {
  const [x, z] = L.PROJECT_SPOTS.wide[k], at = dx => L.project(L.HERO[k], ratio('loop' + k), [x + dx, MIDDLE[building] || 2.2, z - 1]), a = at(1.2), b = at(-1.2);
  return [(a[0] + b[0]) / 200, (a[1] + b[1]) / 200, Math.abs(a[0] - b[0]) / 100];
}

export function geo(content, year) {
  return {
    wide: landmarks(L.PROJECT_SPOTS.wide, content.projects, L.FINAL, ratio('opening')), tall: landmarks(L.PROJECT_SPOTS.tall, content.projects, L.FINAL_TALL, ratio('opening-phone')),
    middle: content.projects.map((p, k) => r1(inLoop(k, p.building)[0] * 100)),
    days: year.days, bw: boxes(year.days, 'wide', ratio('year')), bt: boxes(year.days, 'tall', ratio('year-phone')), ow: nearest(year.days, 'wide'), ot: nearest(year.days, 'tall'),
  };
}
