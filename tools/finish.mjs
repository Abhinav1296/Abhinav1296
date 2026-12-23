// Turns drawn frames (build/frames/<picture>) into the pictures of the README and the films of the web page.
//   node tools/finish.mjs year year-phone year-strip      (--readme: leave the films of the web page alone)
// Result in media/, and media/drawn.json remembers what was drawn. Which files a picture gives: outputs() in lib/data.mjs
import fs from 'node:fs'; import { spawn } from 'node:child_process';
import { file, write, read, mark, stamp, outputs, towers, PICTURES } from './lib/data.mjs';

const args = process.argv.slice(2), readmeOnly = args.includes('--readme'), names = args.filter(a => a !== '--readme'); for (const n of names) if (!PICTURES[n]) throw Error('no picture called ' + n);
const LIMIT = 9.4e6;   // GitHub does not show pictures over 10 MB
const SRGB = ['-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-colorspace', 'bt709'], BT709 = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', '-an'];
const ffmpeg = a => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, SVT_LOG: '1' } }); let e = ''; p.stderr.on('data', d => e += d); p.on('error', no); p.on('close', c => c ? no(Error(e.slice(-800))) : ok()) });
const media = f => file('media', f), size = f => fs.statSync(media(f)).size, kb = f => Math.round(size(f) / 1024) + ' KB', frame = (n, i) => file(`build/frames/${n}/${typeof i === 'number' ? String(i).padStart(3, '0') : i}.png`);

function drawn(n) {   // all frames there, and from the present content and code?
  const p = PICTURES[n], missing = Array.from({ length: p.frames }, (_, i) => i).filter(i => !fs.existsSync(frame(n, i)));
  if (missing.length) throw Error(`${n}: ${missing.length} of ${p.frames} frames are missing, draw them first: node tools/render.mjs ${n}`);
  const s = file(`build/frames/${n}/stamp.txt`); if (fs.existsSync(s) && !fs.readFileSync(s, 'utf8').startsWith(stamp(n))) throw Error(`${n}: these frames are from before the last change, draw them again: node tools/render.mjs ${n}`);
}

// one building out of a row. The foot of the row gets dark, because the sky of the next row follows directly below it
const slice = (p, k, of) => `crop=iw/${of}:ih:iw/${of}*${k}:0,format=gbrp[cut];color=black:s=${p.w / of}x${p.h}:r=${p.fps},format=rgba,geq=r=0:g=0:b=0:a='230*pow(max(0,(Y/H-.78)/.22),1.4)',trim=end_frame=1,loop=-1:1[foot];[cut][foot]overlay=format=gbrp:shortest=1`;

// A moving picture for the README from one or more runs of frames. It plays once and stays on its last frame, unless it is a loop.
// cut: only the part [k, of] of the width, for a row of buildings where each one is a link of its own.
async function moving(out, runs, { still, loop = false, crf = 46, cut }) {
  const p = PICTURES[runs[0]], phone = p.w < p.h, total = runs.reduce((a, n) => a + PICTURES[n].frames, 0), times = loop ? '0' : '1', to = e => media(`readme/${out}.${e}`);
  const input = runs.flatMap(n => ['-framerate', String(p.fps), '-i', frame(n, '%03d')]), join = runs.length > 1 ? runs.map((_, i) => `[${i}]`).join('') + `concat=n=${runs.length}:v=1:a=0,` : '', crop = cut ? slice(p, ...cut) : 'null';
  const avif = q => ffmpeg([...input, '-filter_complex', `${join}${crop},hqdn3d=2:1.6:4:4,format=yuv420p10le`, '-c:v', 'libsvtav1', '-preset', '6', '-crf', String(q), '-svtav1-params', 'tune=0', ...SRGB, '-loop', times, to('avif')]);
  // for browsers without AVIF: every second frame, counted so that the last one is kept
  const webp = (q, w) => ffmpeg([...input, '-filter_complex', `${join}${crop},hqdn3d=2:2:4:4,select='eq(mod(n,2),${(total - 1) % 2})',setpts=N/(${p.fps / 2}*TB),scale=${w}:-2:flags=lanczos`, '-r', String(p.fps / 2), '-c:v', 'libwebp_anim', '-quality', String(q), '-compression_level', '4', '-loop', times, to('webp')]);
  if (phone) crf += 2; await avif(crf); while (size(`readme/${out}.avif`) > LIMIT && crf < 60) await avif(crf += 4);
  let q = 52, w = cut ? 440 : phone ? 600 : 1000; await webp(q, w); while (size(`readme/${out}.webp`) > LIMIT && w > 500) await webp(q -= 4, w -= 100);
  await ffmpeg(['-i', frame(...still), '-filter_complex', crop, '-frames:v', '1', '-q:v', '3', to('jpg')]);
}
// Films of the web page. A dive is also stored backwards, for flying out again.
async function film(n) {
  const p = PICTURES[n], once = !/^loop/.test(n), quick = p.fps >= 25, gop = ['-g', quick ? '12' : '72'], q = quick ? ['30', '48'] : once ? ['26', '43'] : ['28', '47'];
  for (const [out, back] of n.startsWith('dive') ? [[n, ''], [n.replace('dive', 'rise'), ',reverse']] : [[n, '']]) {
    const to = f => media(`site/video/${out}.${f}.mp4`), vf = px => `hqdn3d=2:1.5:4:3,scale=out_color_matrix=bt709:out_range=tv,format=${px}${back}`, input = ['-framerate', String(p.fps), '-i', frame(n, '%03d')];
    await Promise.all([ffmpeg([...input, '-vf', vf('yuv420p'), '-c:v', 'libx264', '-preset', 'medium', '-crf', q[0], ...gop, ...BT709, to('h264')]), ffmpeg([...input, '-vf', vf('yuv420p10le'), '-c:v', 'libsvtav1', '-preset', '6', '-crf', q[1], '-svtav1-params', 'tune=0', ...gop, ...BT709, to('av1')])]);
  }
}
async function finish(n) {
  const p = PICTURES[n], [, kind, k] = /^(hop|loop|dive)(\d)$/.exec(n) || [], files = outputs(n), inReadme = files.some(f => f.startsWith('readme/')), onSite = files.some(f => f.startsWith('site/video/')) && !readmeOnly;
  drawn(n); if (kind === 'loop') drawn('hop' + k);
  for (const d of ['readme', 'site/video', 'site/assets']) fs.mkdirSync(media(d), { recursive: true });
  if (n === 'year-strip') { await ffmpeg(['-i', frame(n, 0), '-vf', 'hqdn3d=1.5:1.5:0:0', '-c:v', 'libwebp', '-quality', '88', '-compression_level', '6', media('readme/year-strip.webp')]); fs.copyFileSync(media('readme/year-strip.webp'), media('site/assets/year-strip.webp')) }
  else {
    if (kind === 'loop') await moving('fly' + k, ['hop' + k, n], { still: [n, p.still] });
    else if (/^street/.test(n)) { const row = towers(n); await Promise.all(row.map((out, i) => moving(out, [n], { still: [n, p.still], loop: true, crf: 34, cut: [i, row.length] }))) }
    else if (inReadme) await moving(n, [n], { still: [n, p.still], loop: /^tools/.test(n), crf: /^(opening|year)/.test(n) ? 43 : 45 });
    if (onSite) await film(n);
    if (files.includes(`site/assets/${n}.jpg`)) await ffmpeg(['-i', frame(n, p.still), '-frames:v', '1', '-q:v', '3', media(`site/assets/${n}.jpg`)]);
  }
  if (files.length) console.log(n + ':  ' + files.filter(f => fs.existsSync(media(f))).map(f => `${f.replace(/^\w+\/(video\/|assets\/)?/, '')} ${kb(f)}`).join('  '));
  write('media/drawn.json', JSON.stringify({ ...Object.fromEntries(Object.entries(read('media/drawn.json', {})).filter(([m]) => PICTURES[m])), [n]: mark(n), ...(kind === 'loop' && { ['hop' + k]: mark('hop' + k) }) }, null, 1) + '\n');
}
for (const n of names) await finish(n);
// files that no picture gives any more
const wanted = new Set(Object.keys(PICTURES).flatMap(outputs)); for (const d of ['readme', 'site/video', 'site/assets']) for (const f of fs.existsSync(media(d)) ? fs.readdirSync(media(d)) : []) if (!wanted.has(`${d}/${f}`)) fs.rmSync(media(`${d}/${f}`));
process.exit(0);
