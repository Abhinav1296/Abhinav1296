// Draws the frames of one or more pictures into build/frames/<picture>/000.png ...
//   node tools/render.mjs year year-over          every frame (a stopped run continues where it was)
//   node tools/render.mjs --all
//   node tools/render.mjs --try year 100          one frame into build/try/year-100.png, to look at a change
// Options: --shard 2/20 (only this part, counted from 1)  --software (no graphics card)  --spp 8 (light samples)  --scale .75 (smaller)
import fs from 'node:fs';import path from 'node:path';
import { serve, ROOT } from './lib/server.mjs';import { openPage, wait } from './lib/chrome.mjs';import { PICTURES } from '../scene/layout.js';import { stamp } from './lib/data.mjs';

const args = process.argv.slice(2), take = (n, d) => { const i = args.indexOf('--' + n); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v }, flag = n => { const i = args.indexOf('--' + n); if (i < 0) return false; args.splice(i, 1); return true };
const software = flag('software') || !!process.env.CI, spp = +take('spp', 0), scale = +take('scale', 1), [part, parts] = take('shard', '1/1').split('/').map(Number), tryOne = flag('try');
let jobs;
if (tryOne) jobs = [[args[0], args[1] ? args[1].split(',').map(Number) : [PICTURES[args[0]]?.still || 0]]];
else jobs = (flag('all') ? Object.keys(PICTURES) : args).map(n => [n, null]);
for (const [n] of jobs) if (!PICTURES[n]) { console.error(`No picture called "${n}". There are: ${Object.keys(PICTURES).join(', ')}`); process.exit(1) }

// frames drawn from older content or older scene code are thrown away
if (!tryOne) for (const [n] of jobs) { const dir = path.join(ROOT, 'build/frames', n), now = `${stamp(n)} ${spp} ${scale}`, f = path.join(dir, 'stamp.txt'); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== now) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, now) } }
// all frames of all pictures in one list, then every parts-th one, so each part takes about as long
const list = jobs.flatMap(([n, only]) => (only || Array.from({ length: PICTURES[n].frames }, (_, i) => i)).map(i => ({ n, i, file: path.join(ROOT, tryOne ? `build/try/${n}-${i}.png` : `build/frames/${n}/${String(i).padStart(3, '0')}.png`) }))).filter((_, k) => k % parts === part - 1).filter(f => tryOne || !fs.existsSync(f.file));
if (!list.length) { console.log('nothing to draw'); process.exit(0) }
const { server, url } = await serve(), page = await openPage(url + '/scene/index.html', { software }); let bad = 0;
try {
  for (let i = 0; !(await page.run('window.ready||0')); i++) { if (i > 2400) throw Error('the scene did not start: ' + await page.run('window.err||"no message"')); await wait(250) }
  const err = await page.run('window.err'); if (err) throw Error(err);
  const t0 = Date.now(); let done = 0;
  for (const f of list) {
    const p = PICTURES[f.n], even = v => Math.round(v * scale / 2) * 2, data = await page.run(`shot('${p.scene}',${even(p.w)},${even(p.h)},${f.i}/${p.frames},${spp || p.spp})`);
    fs.mkdirSync(path.dirname(f.file), { recursive: true }); fs.writeFileSync(f.file + '.part', Buffer.from(data.split(',')[1], 'base64')); fs.renameSync(f.file + '.part', f.file);
    if (++done % 20 === 0 || done === list.length) console.log(`${f.n} ${f.i}  ${done}/${list.length}  ${((Date.now() - t0) / done / 1000).toFixed(2)} s each`);
  }
} catch (e) { console.error(e.message); bad = 1 } finally { await page.close(); server.close() }
process.exit(bad);
