// A tiny local file server, used while drawing and for previews.   node tools/lib/server.mjs [folder] [port]
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', css: 'text/css', ttf: 'font/ttf', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', mp4: 'video/mp4' };
export function serve(root = ROOT, port = 0) {
  const server = http.createServer((q, r) => {
    let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!path.resolve(f).startsWith(path.resolve(root))) { r.writeHead(403).end(); return }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { r.writeHead(404).end('not found'); return }
    const size = fs.statSync(f).size, h = { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-cache' }, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    if (m) { const a = +m[1], b = m[2] ? +m[2] : size - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r) }
    else { r.writeHead(200, { ...h, 'content-length': size }); fs.createReadStream(f).pipe(r) }
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok({ server, url: `http://127.0.0.1:${server.address().port}` })));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log((await serve(path.resolve(process.argv[2] || ROOT), +process.argv[3] || 4180)).url);
