// Finds Chrome, starts it without a window and lets us run code in a page. No packages needed (Node 22 or newer).
import { spawn, spawnSync } from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const wait = t => new Promise(r => setTimeout(r, t));
export function findChrome() {
  const list = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  const f = list.find(p => p && fs.existsSync(p)); if (!f) throw Error('Chrome was not found. Install it, or set the CHROME variable to its path.'); return f;
}
// On Windows through Vulkan: Direct3D crashes on the solid letters (Intel graphics, December 2026).
// software: draw with the processor instead of a graphics card (slower, works everywhere, used on GitHub)
export async function openPage(url, { software = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scene-')), gpu = software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : process.platform === 'win32' ? ['--enable-gpu', '--use-angle=vulkan'] : ['--enable-gpu'];
  const p = spawn(findChrome(), ['--headless=new', ...gpu, '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--no-first-run', ...(process.env.CI ? ['--no-sandbox', '--disable-dev-shm-usage'] : []), '--remote-debugging-port=0', `--user-data-dir=${dir}`, 'about:blank'], { stdio: 'ignore' });
  const close = async () => { p.kill(); await wait(600); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 4 }) } catch { } };
  try {
    let port; for (let i = 0; i < 240 && !port; i++) { try { port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0] } catch { } if (!port) await wait(250) }
    if (!port) throw Error('Chrome did not start');
    let tab; for (let i = 0; i < 80 && !tab; i++) { try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page') } catch { } if (!tab) await wait(250) }
    const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no });
    let id = 0; const waiting = {}; ws.onmessage = e => { const m = JSON.parse(e.data); waiting[m.id]?.(m); delete waiting[m.id] };
    const send = (method, params = {}) => new Promise(r => { waiting[++id] = r; ws.send(JSON.stringify({ id, method, params })) });
    const run = async code => { const m = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }), x = m.result?.exceptionDetails; if (x) throw Error((x.exception?.description || x.text).slice(0, 800)); return m.result?.result?.value };
    await send('Runtime.enable'); await send('Page.enable'); await send('Page.navigate', { url });
    return { run, send, close };
  } catch (e) { await close(); throw e }
}
export { wait };
