// Writes README.md and the hover page (build/site) from content.json and data/.   node tools/build.mjs
import fs from 'node:fs';import { content as C, year, repositories, file, read, write, isYear, PICTURES } from './lib/data.mjs';import { geo } from './lib/geo.mjs';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const MEDIA = `https://raw.githubusercontent.com/${C.user}/${C.user}/media/readme/`, PAGE = `https://${C.user.toLowerCase()}.github.io/${C.user}/`;

// ---- README ----------------------------------------------------------------
function picture(n, alt) {
  const phone = PICTURES[n + '-phone'], src = (kind, name, media) => `<source${kind ? ` type="image/${kind}"` : ''}${media ? ` media="${media}"` : ''} srcset="${MEDIA}${name}">`, still = '(prefers-reduced-motion: reduce)', small = '(max-width: 600px)';
  return '<picture>' + (phone ? src('', `${n}-phone.jpg`, `${still} and ${small}`) : '') + src('', `${n}.jpg`, still) + (phone ? src('avif', `${n}-phone.avif`, small) : '') + src('avif', `${n}.avif`) + (phone ? src('webp', `${n}-phone.webp`, small) : '') + `<img src="${MEDIA}${n}.webp" width="100%" alt="${esc(alt)}"></picture>`;
}
const SHOWS = { face: 'a building showing a face being scanned', brain: 'a building showing a brain scan with the tumour glowing', ecg: 'a building showing a running heartbeat', sound: 'towers moving like sound bars', flowchart: 'a building showing a flowchart drawing itself', page: 'a building showing a document being read' };
const total = year.total.toLocaleString('en-US'), and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (/^and /.test(a.at(-1)) ? ' ' : ' and ') + a.at(-1), featured = C.projects.map(p => p.url.split('/').pop().toLowerCase());
const projects = C.projects.map((p, k) => `<details name="city">
<summary><b>${esc(p.name)}</b></summary>
<br>

<a href="${p.url}">${picture('close' + k, `${p.name}: ${SHOWS[p.building] || 'its building in the city'}`)}</a>

<p>${esc(p.text)} <a href="${p.url}">${p.linkText || 'Open the repository'}</a>${p.demo ? ` or <a href="${p.demo}">try it live</a>` : ''}</p>

</details>`).join('\n\n');

const R = C.repositories, hidden = new Set([...R.hide.map(n => n.toLowerCase()), ...featured]);
const others = repositories.filter(r => !hidden.has(r.name.toLowerCase())).map(r => { const w = R.written[r.name] || {}; return { url: r.url, name: w.name || r.name.replace(/[-_]+/g, ' '), text: w.text || r.about, demo: w.demo || r.demo } }).filter(r => r.text).slice(0, R.show);
const table = '| Repository | What it does |\n| :-- | :-- |\n' + others.map(r => `| [${r.name.replace(/\|/g, ' ')}](${r.url}) | ${r.text.replace(/\|/g, ' ').replace(/</g, '&lt;')}${/^https?:/.test(r.demo) ? ` ([live](${r.demo}))` : ''} |`).join('\n');
const work = C.work.map(w => `**${w.company}**, ${w.role}, ${w.when}<br>\n${w.text}${w.built ? ` Built so far: ${and(w.built)}.` : ''}`).join('\n\n');

write('README.md', `<!-- Written by tools/build.mjs from content.json. Change content.json, not this file: the daily run writes it again. See AGENTS.md. -->

<details>
<summary>Click the city to see every project
<br><br>
${picture('flight', `${C.name}, ${C.role}. A flight over a city at sunset where every project is a building.`)}
</summary>
<br>

${picture('overview', `The city from above with ${and(C.projects.map(p => p.name))}`)}

${projects}

</details>

${C.about} ${C.facts.join(' ')}

${C.links.map(l => `[${l.name}](${l.url})`).concat(`[Fly through the city yourself](${PAGE})`).join(' &nbsp; ')}

### Work

${picture('work', `An avenue at sunset with ${and(C.work.map(w => w.company))} on the rooftops`)}

${work}

### Tools

${picture('tools', `Towers by the water carrying the names of the tools: ${C.tools.map(t => t.items.join(', ')).join(', ')}`)}

### My year on GitHub

<details>
<summary>Click my year to see it from above
<br><br>
${picture('year', `${total} contributions in the last year, one building for each day`)}
</summary>
<br>

${picture('year-over', 'The same year from above, with the months')}

</details>

### Certificates

${C.certificates.map(c => `${c.name}, ${c.from}`).join('<br>\n')}

<details>
<summary><b>${others.length} more repositories</b></summary>
<br>

${table}

</details>
`);

// ---- hover page ------------------------------------------------------------
const out = file('build/site'); fs.rmSync(out, { recursive: true, force: true });
if (fs.existsSync(file('media/site'))) fs.cpSync(file('media/site'), out, { recursive: true });
fs.cpSync(file('site'), out, { recursive: true });fs.copyFileSync(file('scene/jost.ttf'), out + '/jost.ttf');
const fill = { name: esc(C.name), role: esc(C.role), line: esc(C.cityLine), total, projects: C.projects.map(p => `<a href="${p.url}" data-text="${esc(p.text)}"${p.linkText ? ` data-open="${esc(p.linkText)}"` : ''}>${esc(p.name)}</a>`).join('\n') };
write('build/site/index.html', fs.readFileSync(file('site/index.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in fill)) throw Error('site/index.html asks for unknown ' + k); return fill[k] }));
write('build/site/data.js', `window.USER=${JSON.stringify(C.user)};window.GEO=${JSON.stringify(geo(C, year))};\n`);
const missing = Object.keys(PICTURES).filter(n => !/^(lift|year-lift|dive)/.test(n) && !fs.existsSync(file(`media/readme/${n}.avif`)));
console.log(`README.md (${others.length} other repositories) and build/site are written.` + (missing.length ? ` Not drawn yet: ${missing.join(' ')}` : ''));
