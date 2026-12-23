// Shows the README about as GitHub does, and the web page, before anything is published.   node tools/preview.mjs [port]
//   /readme  dark   /readme-light  light   /page/  the web page        (add ?still to see what people with animations turned off see)
import fs from 'node:fs';import http from 'node:http';import { file } from './lib/data.mjs';import { MEDIA } from './build.mjs';import { serve } from './lib/server.mjs';
const inline = t => t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(?<!!)\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
function html(light, still) {
  let t = fs.readFileSync(file('README.md'), 'utf8').replaceAll(MEDIA, '/media/readme/').replace(/ (id|name)="(fly-[^"]+)"/g, ' $1="user-content-$2"');if (!still) t = t.replace(/<source media="\(prefers-reduced-motion[^>]*>/g, '');
  t = t.split(/\n\n+/).map(b => /^### /.test(b) ? `<h3>${b.slice(4)}</h3>` : /^\|/.test(b) ? '<table>' + b.split('\n').filter((_, i) => i !== 1).map((r, i) => '<tr>' + r.slice(1, -1).split('|').map(c => `<t${i ? 'd' : 'h'}>${inline(c.trim())}</t${i ? 'd' : 'h'}>`).join('') + '</tr>').join('') + '</table>' : /^\s*<(?!a |b>|picture>)/.test(b) ? b : `<p>${inline(b)}</p>`).join('\n');
  const [bg, ink, link, line] = light ? ['#fff', '#1f2328', '#0969da', '#d1d9e0'] : ['#0d1117', '#f0f6fc', '#4493f8', '#3d444d'];
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Preview of the profile</title><style>:root{color-scheme:${light ? 'light' : 'dark'}}body{margin:0;background:${bg};color:${ink};font:14px/1.5 -apple-system,"Segoe UI",sans-serif}main{max-width:846px;margin:24px auto;padding:0 16px}img{max-width:100%;vertical-align:middle}p,details,table{margin:0 0 16px}summary{cursor:pointer}a{color:${link}}h3{margin:24px 0 16px;font-size:1.25em;line-height:1.25}table{border-collapse:collapse}td,th{border:1px solid ${line};padding:6px 13px;text-align:start}table{display:block;width:max-content;max-width:100%;overflow:auto}td[nowrap]{white-space:nowrap}</style><main>${t}</main>`;
}
const { url } = await serve();   // files
const port = +process.argv[2] || 4180;
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), m = /^\/readme(-light)?$/.exec(u.pathname);
  if (m || u.pathname === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(html(!!m?.[1], u.searchParams.has('still'))); return }
  // Films play here even when this computer has animations turned off; ?still shows the page without them.
  if (/^\/page\/(index\.html)?$/.test(u.pathname) && !u.searchParams.has('still')) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(fs.readFileSync(file('build/site/index.html'), 'utf8').replace('<html', '<html data-motion="play"'));return }
  const p = http.request(url + u.pathname.replace(/^\/page\//, '/build/site/'), { headers: q.headers }, a => { r.writeHead(a.statusCode, a.headers);a.pipe(r) });p.on('error', () => r.destroy());r.on('close', () => p.destroy());p.end();
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/readme   /readme-light   /page/`));
