// Writes README.md and the web page (build/site) from content.json and data/.   node tools/build.mjs
import fs from 'node:fs';import { content as C, year, repositories, file, write, outputs, PICTURES } from './lib/data.mjs';import { geo } from './lib/geo.mjs';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const MEDIA = `https://raw.githubusercontent.com/${C.user}/${C.user}/media/readme/`, PAGE = `https://${C.user.toLowerCase()}.github.io/${C.user}/`;

// ---- README ----------------------------------------------------------------
// What GitHub allows and this page relies on: pictures inside <summary> and <a>; <details name> closes the others when one opens; a link to a place
// inside a closed <details> opens it (GitHub puts "user-content-" before every id); a film starts when its <details> is opened.
const src = (name, type, media) => `<source${type ? ` type="image/${type}"` : ''}${media ? ` media="${media}"` : ''} srcset="${MEDIA}${name}">`, SMALL = '(max-width: 600px)', STILL = '(prefers-reduced-motion: reduce)';
function picture(n, alt) {
  const phone = PICTURES[n + '-phone'];
  return '<picture>' + (phone ? src(`${n}-phone.jpg`, '', `${STILL} and ${SMALL}`) : '') + src(`${n}.jpg`, '', STILL) + (phone ? src(`${n}-phone.avif`, 'avif', SMALL) : '') + src(`${n}.avif`, 'avif') + (phone ? src(`${n}-phone.webp`, 'webp', SMALL) : '') + `<img src="${MEDIA}${n}.webp" width="100%" alt="${esc(alt)}"></picture>`;
}
// One building of the street. Three of them side by side make a row, on a phone two; nothing may stand between them, not even a space, or a gap shows.
const slice = (k, alt) => { const one = (e, type, w) => { const t = type ? ` type="image/${type}"` : '', still = type ? '' : `${STILL}`, m = (a, b) => [a, b].filter(Boolean).join(' and ');
  return `<source${t} media="${m(still, SMALL)}" width="50%" srcset="${MEDIA}tower${k}-phone.${e}">` + (e === 'webp' ? '' : `<source${t}${still ? ` media="${still}"` : ''} srcset="${MEDIA}tower${k}.${e}">`) };
  return `<picture>${one('jpg')}${one('avif', 'avif')}${one('webp', 'webp')}<img src="${MEDIA}tower${k}.webp" width="33.33%" align="top" alt="${esc(alt)}"></picture>` };
const SHOWS = { face: 'a building showing a face being scanned', brain: 'a building showing a brain scan with the tumour glowing', ecg: 'a building showing a running heartbeat', sound: 'towers moving like sound bars', flowchart: 'a building showing a flowchart drawing itself', page: 'a building showing a document being read' };
const total = year.total.toLocaleString('en-US'), and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (/^and /.test(a.at(-1)) ? ' ' : ' and ') + a.at(-1), featured = C.projects.map(p => p.url.split('/').pop().toLowerCase());
const spot = p => 'fly-' + p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), fly = (label, p) => `<a href="#user-content-${spot(p)}">${label}: ${esc(p.name)}</a>`, six = C.projects.length;
const street = C.projects.map((p, k) => `<a href="#user-content-${spot(p)}">${slice(k, `${[p.name, p.number].filter(Boolean).join(', ')}: ${SHOWS[p.building] || 'its building in the city'}`)}</a>`).join('');
const projects = C.projects.map((p, k) => `<details name="city">
<summary>${esc(p.name)}</summary>
<div id="${spot(p)}"></div>

<a href="${p.url}">${picture('fly' + k, `${p.name}: ${SHOWS[p.building] || 'its building in the city'}`)}</a>
<p>${esc(p.text)} <a href="${p.url}">${p.linkText || 'Open the repository'}</a>${p.demo ? ` or <a href="${p.demo}">try it live</a>` : ''}</p>
<p align="center">${fly('Previous', C.projects[(k + six - 1) % six])} &emsp; ${fly('Next', C.projects[(k + 1) % six])}</p>
</details>`).join('\n');

const R = C.repositories, hidden = new Set([...R.hide.map(n => n.toLowerCase()), ...featured]);
const others = repositories.filter(r => !hidden.has(r.name.toLowerCase())).map(r => { const w = R.written[r.name] || {}; return { url: r.url, name: w.name || r.name.replace(/[-_]+/g, ' '), text: w.text || r.about, demo: w.demo || r.demo } }).filter(r => r.text).slice(0, R.show);
const table = '| Repository | What it does |\n| :-- | :-- |\n' + others.map(r => `| [${r.name.replace(/\|/g, ' ')}](${r.url}) | ${r.text.replace(/\|/g, ' ').replace(/</g, '&lt;')}${/^https?:/.test(r.demo) ? ` ([live](${r.demo}))` : ''} |`).join('\n');
const work = C.work.map(w => `**${w.company}**, ${w.role}, ${w.when}<br>\n${w.text}${w.built ? ` Built so far: ${and(w.built)}.` : ''}`).join('\n\n');
// the first month that is whole in the strip, usually where the reader wants to scroll to
const [y0, m0, d0] = year.days[0][0].split('-').map(Number), firstMonth = new Date(Date.UTC(y0, m0 - 1 + (d0 > 7 ? 1 : 0), 1)).toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
// A strip wider than the page. In a table written from right to left GitHub lets the reader scroll it, and it starts at its right end, today.
// The line of invisible wide spaces keeps the table that wide; the picture alone would be shrunk to the page.
// The line of words and wide spaces (14 pixels each on the profile page, where the text is smaller than on the page of the repository) under the picture has to be as long as the picture: shorter and the picture is squeezed, longer and there is a hole beside January.
const S = PICTURES['year-strip'], H = 420, W = Math.round(S.w * H / S.h), back = `Scroll left to go back to ${firstMonth}`, strip = `<table dir="rtl"><tr><td nowrap><picture><img src="${MEDIA}year-strip.webp" width="${W}" height="${H}" alt="The same year as one long strip, month by month"></picture><br>${back}${'&emsp;'.repeat(Math.ceil((W - back.length * 5.9) / 14))}</td></tr></table>`;

write('README.md', `<!-- Written by tools/build.mjs from content.json. Change content.json, not this file: the automatic update writes it again. See AGENTS.md. -->

<a href="${PAGE}">${picture('opening', `${C.name}, ${C.role}. A city rises from the ground, then the name, then six towers, one for each project.`)}</a>

<p>${street}</p>

<details>
<summary>Click a building to fly to it, or choose one here</summary>
<br>

${projects}

</details>

${C.about} ${C.facts.join(' ')}

${C.links.map(l => `[${l.name}](${l.url})`).concat(`[Fly through the city yourself](${PAGE})`).join(' &nbsp; ')}

### Work

<a href="${C.links[0].url}">${picture('work', `A road at sunset that passes ${and([...C.work].reverse().map(w => `${w.company} (${w.when})`))}`)}</a>

<details>
<summary>What I did at each company</summary>
<br>

${work}

</details>

### ${total} contributions in the last year

<a href="https://github.com/${C.user}?tab=overview">${picture('year', `${total} contributions in the last year. Every day is a tower that rises, month by month.`)}</a>

Every tower is one day. The city grows by itself, every day.

${strip}

<details>
<summary><b>Tools</b></summary>
<br>

<a href="${PAGE}">${picture('tools', 'Towers at sunset that carry the names of the tools as lit signs')}</a>

${C.tools.map(t => `${t.group}: ${t.items.join(', ')}`).join('<br>\n')}

</details>
<details>
<summary><b>Certificates</b></summary>
<br>

${C.certificates.map(c => `${c.name}, ${c.from}`).join('<br>\n')}

</details>
<details>
<summary><b>${others.length} more repositories</b></summary>
<br>

${table}

</details>
`);

// ---- web page ------------------------------------------------------------
const out = file('build/site'); fs.rmSync(out, { recursive: true, force: true });
if (fs.existsSync(file('media/site'))) fs.cpSync(file('media/site'), out, { recursive: true });
fs.cpSync(file('site'), out, { recursive: true });fs.copyFileSync(file('scene/jost.ttf'), out + '/jost.ttf');
const fill = { name: esc(C.name), role: esc(C.role), line: esc(C.cityLine), total, projects: C.projects.map(p => `<a href="${p.url}" data-text="${esc(p.text)}"${p.linkText ? ` data-open="${esc(p.linkText)}"` : ''}>${esc(p.name)}</a>`).join('\n') };
write('build/site/index.html', fs.readFileSync(file('site/index.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in fill)) throw Error('site/index.html asks for unknown ' + k); return fill[k] }));
write('build/site/data.js', `window.USER=${JSON.stringify(C.user)};window.GEO=${JSON.stringify(geo(C, year))};\n`);
const missing = Object.keys(PICTURES).filter(n => outputs(n).some(f => !fs.existsSync(file('media', f))));
console.log(`README.md (${others.length} other repositories) and build/site are written.` + (missing.length ? ` Not drawn yet: ${missing.join(' ')}` : ''));
