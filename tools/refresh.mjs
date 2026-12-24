// Gets fresh facts from GitHub into data/.
//   node tools/refresh.mjs          the repository list
//   node tools/refresh.mjs --year   the contribution year as well (then the year pictures count as out of date)
// Works without a login. With GITHUB_TOKEN set (as in the workflow) it uses GitHub's API for the contributions too.
import fs from 'node:fs';import { content, read, write } from './lib/data.mjs';
const user = content.user, token = process.env.GITHUB_TOKEN, today = new Date().toISOString().slice(0, 10);
const head = { 'user-agent': 'profile-readme', accept: 'application/vnd.github+json', ...(token && { authorization: 'Bearer ' + token }) };
const say = (kind, text) => { console.log(process.env.CI && kind ? `::${kind}::${text}` : text); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + '\n\n') };
const get = async (url, o = {}) => { for (let i = 0; ; i++) { try { const r = await fetch(url, { headers: head, ...o, signal: AbortSignal.timeout(30000) }); if (r.ok) return r; throw Error(`${url} answered ${r.status}`) } catch (e) { if (i === 2) throw e; await new Promise(r => setTimeout(r, 3000 * (i + 1))) } } };

// ---- repositories: public, own work only -----------------------------------
const all = []; for (let page = 1; ; page++) { const part = await (await get(`https://api.github.com/users/${user}/repos?type=owner&per_page=100&page=${page}`)).json(); all.push(...part); if (part.length < 100) break }
if (!all.length) throw Error('GitHub returned no repositories; nothing was changed');
const words = t => (t || '').trim().split(/\s+/).filter(Boolean).length, R = content.repositories, hidden = new Set(R.hide);
// one line about a repository: its GitHub description, or else the first real sentence of its README
async function line(r) {
  if (words(r.description) >= 3) return r.description.trim().replace(/\.$/, '');
  if (R.written[r.name] || hidden.has(r.name)) return '';
  const q = await fetch(`https://api.github.com/repos/${user}/${r.name}/readme`, { headers: { ...head, accept: 'application/vnd.github.raw+json' }, signal: AbortSignal.timeout(30000) }); if (!q.ok) return '';
  const text = (await q.text()).replace(/```[\s\S]*?```|<!--[\s\S]*?-->/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '');
  for (const l of text.split(/\r?\n/)) {
    if (/^\s*([#>|*\-+=]|\d+\.)/.test(l) && !/^\s*\*\*/.test(l)) continue;
    const t = l.replace(/[*_`~]/g, '').replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim(), one = t.split(/(?<=[.!?])\s/)[0].replace(/[.!:]$/, '');
    if (words(one) >= 5 && one.length <= 170 && /^[\p{L}\d]/u.test(one) && !/^welcome\b|https?:|\b(badge|license|install|clone)\b/i.test(one)) return one;
  }
  return '';
}
// A demo that is gone (404 or 410) is not linked. Any other trouble may be short, so then the link stays.
const demo = async url => { if (!/^https?:/.test(url || '')) return url || ''; try { const r = await fetch(url, { signal: AbortSignal.timeout(15000) }); if (r.status === 404 || r.status === 410) { console.log(`Demo link left out, it no longer exists: ${url}`); return ''; } } catch {} return url; };
// The profile repository itself is left out: its own update would change its date and cause another update, every time.
const list = [];for (const r of all.filter(r => !r.fork && !r.private && !r.archived && r.name.toLowerCase() !== user.toLowerCase()).sort((a, b) => a.pushed_at < b.pushed_at ? 1 : -1)) list.push({ name: r.name, url: r.html_url, about: await line(r), demo: await demo(r.homepage), pushed: r.pushed_at.slice(0, 10) });
write('data/repositories.json', JSON.stringify(list, null, 1) + '\n');say('', `Repositories: ${list.length} own public ones.`);
const silent = list.filter(r => !r.about && !R.written[r.name] && !hidden.has(r.name)).map(r => r.name).filter(n => !content.projects.some(p => p.url.endsWith('/' + n)));
if (silent.length) say('', `Not listed on the profile because nothing says what they are: ${silent.join(', ')}. A description on GitHub is enough.`);

// ---- the contribution year -------------------------------------------------
if (process.argv.includes('--year')) {
  const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
  const fromApi = async () => {
    const query = 'query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionLevel}}}}}}', r = await (await get('https://api.github.com/graphql', { method: 'POST', body: JSON.stringify({ query, variables: { u: user } }) })).json(), c = r.data.user.contributionsCollection.contributionCalendar;
    return { total: c.totalContributions, days: c.weeks.flatMap(w => w.contributionDays).map(d => [d.date, LEVEL[d.contributionLevel]]) };
  };
  const fromPage = async () => {
    const html = await (await get(`https://github.com/users/${user}/contributions`)).text();
    return { total: +(html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1] ?? 'x').replace(/,/g, ''), days: [...html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*data-level="(\d)"/g)].map(m => [m[1], +m[2]]) };
  };
  let now; if (token) try { now = await fromApi() } catch (e) { say('', `The API did not give the contributions (${e.message}), reading the public page instead.`) } now ??= await fromPage();
  now.days.sort((a, b) => a[0] < b[0] ? -1 : 1);while (now.days.length && new Date(now.days[0][0]).getUTCDay()) now.days.shift();now.days = now.days.slice(-371);   // whole weeks, 53 at most, first day a Sunday
  while (now.days.length && new Date(now.days[0][0]).getUTCDay()) now.days.shift();
  if (now.days.length < 350 || !Number.isInteger(now.total) || now.days.some(d => !(d[1] >= 0 && d[1] <= 4))) throw Error('The contribution calendar could not be read; the old one stays');
  const last = read('data/contributions.json', { total: 0 });
  // A sudden big drop means GitHub hides the private contributions from everyone else. Then the last good year stays.
  if (now.total < last.total * .6) {
    say('warning', `The year was NOT updated. GitHub shows the public ${now.total} contributions, but the drawing has ${last.total}. To fix it: open https://github.com/${user}, click "Contribution settings" above the graph and switch on "Private contributions". The next automatic update then works by itself.`);
    write('data/contributions.json', JSON.stringify({ ...last, checked: today }) + '\n');
  } else { write('data/contributions.json', JSON.stringify({ total: now.total, checked: today, days: now.days }) + '\n');say('', `Contributions: ${now.total} (before: ${last.total}).`) }
}
