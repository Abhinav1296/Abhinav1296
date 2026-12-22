// Turns drawn frames (build/frames/<picture>) into the pictures of the README and the films of the page.
//   node tools/finish.mjs year year-over      (--readme: leave the films of the page alone)
// Result in media/, and media/drawn.json remembers what was drawn
import fs from 'node:fs';import { spawn } from 'node:child_process';
import { file, write, read, mark, stamp, year, PICTURES } from './lib/data.mjs';import { months, monthShown } from './lib/geo.mjs';
import { serve } from './lib/server.mjs';import { openPage } from './lib/chrome.mjs';import * as L from '../scene/layout.js';

const args = process.argv.slice(2), readmeOnly = args.includes('--readme'), names = args.filter(a => a !== '--readme');for (const n of names) if (!PICTURES[n]) throw Error('no picture called ' + n);
const SITE_ONLY = /^(lift|year-lift|dive)/, README_ONLY = /^(work|tools)/, LIMIT = 9.4e6;   // GitHub does not show pictures over 10 MB
const AVIF_CRF = { flight: 40, overview: 42, year: 40, close: 40, work: 40, tools: 40 }, SRGB = ['-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-colorspace', 'bt709'], BT709 = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', '-an'];
const ffmpeg = a => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: ['ignore', 'ignore', 'pipe'] }); let e = ''; p.stderr.on('data', d => e += d); p.on('error', no); p.on('close', c => c ? no(Error(e.slice(-800))) : ok()) });
const size = f => fs.statSync(file(f)).size, kb = f => Math.round(size(f) / 1024) + ' KB';

// month names for the README's view from above (the page draws its own, as text)
async function monthNames(n) {
  const p = PICTURES[n], phone = p.months === 'tall', all = months(year.days, phone ? L.YEAR_OVER_TALL : L.YEAR_OVER, p.w / p.h), list = all.filter((_, i) => monthShown(i, all.length, phone));
  const { server, url } = await serve(), page = await openPage(url + '/content.json', { software: true });
  const draw = async (list, w, h, phone) => {
    const f = new FontFace('Jost', 'url(/scene/jost.ttf)', { weight: '100 900' });await f.load();document.fonts.add(f);
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');g.textAlign = 'right';g.textBaseline = 'middle';g.lineJoin = 'round';
    for (const pass of [0, 1]) for (const [m, x, y] of list) { const z = Math.round((13 + Math.max(0, y - 20) * .14) * w / (phone ? 400 : 846)), at = [M[m - 1], x / 100 * w - .15 * z, y / 100 * h + .3 * z];g.font = `500 ${z}px Jost`; if (pass) { g.filter = 'none';g.fillStyle = 'rgb(255,233,201)';g.fillText(...at) } else { g.filter = 'blur(3px)';g.lineWidth = 2 * Math.max(2, z / 9);g.strokeText(...at);g.fillText(...at) } }
    return c.toDataURL('image/png');
  };
  try { const d = await page.run(`(${draw})(${JSON.stringify(list)},${p.w},${p.h},${phone})`); write(`build/months-${n}.png`, Buffer.from(d.split(',')[1], 'base64')) } finally { await page.close(); server.close() }
  return file(`build/months-${n}.png`);
}

async function finish(n) {
  const p = PICTURES[n], frames = i => file(`build/frames/${n}/${i}.png`), missing = Array.from({ length: p.frames }, (_, i) => String(i).padStart(3, '0')).filter(i => !fs.existsSync(frames(i)));
  if (missing.length) throw Error(`${n}: ${missing.length} of ${p.frames} frames are missing, draw them first: node tools/render.mjs ${n}`);
  const s = `build/frames/${n}/stamp.txt`; if (fs.existsSync(file(s)) && !fs.readFileSync(file(s), 'utf8').startsWith(stamp(n))) throw Error(`${n}: these frames are from before the last change, draw them again: node tools/render.mjs ${n}`);
  const input = ['-framerate', String(p.fps), '-i', frames('%03d')], still = String(p.still || 0).padStart(3, '0');
  for (const d of ['media/readme', 'media/site/video', 'media/site/assets']) fs.mkdirSync(file(d), { recursive: true });

  if (!SITE_ONLY.test(n)) {
    const names = p.months ? await monthNames(n) : null, over = names ? ['-i', names] : [], to = f => file(`media/readme/${n}.${f}`), kind = Object.keys(AVIF_CRF).find(k => n.startsWith(k)), first = names ? '[0][1]overlay=format=gbrp,' : '';
    const avif = crf => ffmpeg([...input, ...over, '-filter_complex', `${first}hqdn3d=1.5:1.2:2:2,format=yuv420p10le`, '-c:v', 'libsvtav1', '-preset', '6', '-crf', String(crf), '-svtav1-params', 'tune=0', ...SRGB, '-loop', '0', to('avif')]);
    const webp = (q, w) => ffmpeg([...input, ...over, '-filter_complex', `${first}hqdn3d=2:2:4:4,fps=12,scale=${w}:-2:flags=lanczos`, '-c:v', 'libwebp_anim', '-quality', String(q), '-compression_level', '4', '-loop', '0', to('webp')]);
    await avif((AVIF_CRF[kind] || 42) + (p.w < p.h ? 2 : 0));
    let q = 52, w = p.w < p.h ? 600 : 1000; await webp(q, w); while (size(`media/readme/${n}.webp`) > LIMIT && w > 500) await webp(q -= 4, w -= 100);
    await ffmpeg(['-i', frames(still), ...over, '-filter_complex', names ? '[0][1]overlay=format=gbrp' : 'null', '-frames:v', '1', '-q:v', '3', to('jpg')]);
    console.log(n, ...['avif', 'webp', 'jpg'].map(e => `${e} ${kb(`media/readme/${n}.${e}`)}`));
  }
  if (!README_ONLY.test(n) && !readmeOnly) {
    const move = p.fps >= 25, gop = ['-g', move ? '12' : '72'], vf = (px, back) => `hqdn3d=2:1.5:5:4,scale=out_color_matrix=bt709:out_range=tv,format=${px}${back ? ',reverse' : ''}`;
    // a dive is also stored backwards, for flying out again
    for (const [out, back] of n.startsWith('dive') ? [[n, 0], [n.replace('dive', 'rise'), 1]] : [[n, 0]]) {
      const to = f => file(`media/site/video/${out}.${f}.mp4`);
      await Promise.all([ffmpeg([...input, '-vf', vf('yuv420p', back), '-c:v', 'libx264', '-preset', 'medium', '-crf', move ? '30' : '29', ...gop, ...BT709, to('h264')]), ffmpeg([...input, '-vf', vf('yuv420p10le', back), '-c:v', 'libsvtav1', '-preset', '6', '-crf', move ? '48' : '50', '-svtav1-params', 'tune=0', ...gop, ...BT709, to('av1')])]);
      console.log(out, ...['h264', 'av1'].map(e => `${e} ${kb(`media/site/video/${out}.${e}.mp4`)}`));
    }
    if ('still' in p) await ffmpeg(['-i', frames(still), '-frames:v', '1', '-q:v', '4', file(`media/site/assets/${n}.jpg`)]);
  }
  write('media/drawn.json', JSON.stringify({ ...read('media/drawn.json', {}), [n]: mark(n) }, null, 1) + '\n');
}
for (const n of names) await finish(n);
process.exit(0);
