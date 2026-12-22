// Works out where each building is on screen, in percent of the picture, so the page knows what the pointer is on.
import { PROJECT_SPOTS, PROJECT_TOP, OVER, OVER_TALL, YEAR_OVER, YEAR_OVER_TALL, DAY_HEIGHT, PICTURES, weekX, dayZ, project } from '../../scene/layout.js';
const ratio = n => PICTURES[n].w / PICTURES[n].h, r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;

function landmarks(spots, projects, cam, aspect) {
  return spots.map(([X, Z], i) => {
    const p = []; for (const s of [-cam.sway, 0, cam.sway]) for (const a of [-1.8, 1.8]) for (const y of [0, PROJECT_TOP[projects[i].building] + .65]) p.push(project(cam, aspect, [X + a, y, Z - .8], s));
    const x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)].map(r1);
  });
}
function boxes(days, cam, aspect) {
  return days.map(([, l], n) => {
    const x = weekX(Math.floor(n / 7)) + .5, z = dayZ(n % 7) + .5, f = l ? .37 : .43, h = l ? DAY_HEIGHT[l] : .06;
    return [0, h].flatMap(y => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => project(cam, aspect, [x + a * f, y, z + b * f]).map(r2)));
  });
}
export function months(days, cam, aspect) {
  const o = []; let last;
  days.forEach(([d], n) => { if (d.slice(0, 7) === last) return; last = d.slice(0, 7); if (n < 7 && +d.slice(8) > 1) return; o.push([d.slice(5, 7), ...project(cam, aspect, [weekX(Math.floor(n / 7)) + .5, 0, 22.6]).map(r1)]) });
  return o;
}
// every second month at the far end of the year, where the names would run into each other
export const monthShown = (i, count, phone) => !(i && i < count - 1 && i < (phone ? 6 : 5) && i % 2);
const nearest = (days, c) => days.map((_, n) => [Math.hypot(weekX(Math.floor(n / 7)) + .5 - c.x, dayZ(n % 7) + .5 - c.z), n]).sort((a, b) => a[0] - b[0]).map(v => v[1]);

export function geo(content, year) {
  const w = ratio('year-over'), t = ratio('year-over-phone'), D = year.days;
  return {
    wide: landmarks(PROJECT_SPOTS.wide, content.projects, OVER, ratio('overview')), tall: landmarks(PROJECT_SPOTS.tall, content.projects, OVER_TALL, ratio('overview-phone')),
    days: D, bw: boxes(D, YEAR_OVER, w), bt: boxes(D, YEAR_OVER_TALL, t), mw: months(D, YEAR_OVER, w), mt: months(D, YEAR_OVER_TALL, t), ow: nearest(D, YEAR_OVER), ot: nearest(D, YEAR_OVER_TALL),
  };
}
