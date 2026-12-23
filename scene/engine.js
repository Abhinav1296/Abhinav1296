// The drawing engine: WebGL2 setup, the city grid, sign words, solid letters, sparks, and frame().
// Scenes (opening.js, flights.js, year.js, ...) build a world with it and hand it a camera.

const load = async f => (await fetch(f)).text();
const [cityFrag, finishFrag, copyFrag] = await Promise.all(['city.frag', 'finish.frag', 'copy.frag'].map(load));
const c = document.getElementById('c'), gl = c.getContext('webgl2', {preserveDrawingBuffer: true, antialias: false});
window.err = ''; window.gl = gl;
for (const e of ['EXT_color_buffer_float', 'OES_texture_float_linear']) if (!gl.getExtension(e)) window.err += e + ' is missing ';

function program(frag) {
  const p = gl.createProgram(), u = {};
  for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, frag]]) {
    const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) window.err += gl.getShaderInfoLog(h);
    gl.attachShader(p, h);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) window.err += gl.getProgramInfoLog(p);
  return {p, u: n => u[n] ?? (u[n] = gl.getUniformLocation(p, n))};
}
const A = program(cityFrag), B = program(finishFrag), C = program(copyFrag);
const f1 = (p, n, v) => gl.uniform1f(p.u(n), v), i1 = (p, n, v) => gl.uniform1i(p.u(n), v);
const bind = (p, n, t, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); i1(p, n, unit); };
function tex(w, h, int, fmt, type, data, f = gl.NEAREST) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, int, w, h, 0, fmt, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f == gl.NEAREST ? f : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
}

// repeatable random numbers: the same seed always gives the same city
let seed = 7; export const setSeed = v => { seed = v; };
export const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; seed ^= seed >>> 15; return (seed >>> 0) / 4294967296; };

// ---- the city grid ----
// One building = a list of boxes [cx,cz,hx,hz, y0,y1,type,seed], relative to its square of 1 x 1.
// Types: 0 glass, 1 stone, 2 bands, 3 fins, 4 screen, 5 cut-out word, 6 dark steel, 7 red lamp, 8 bronze, 9 lit band,
// 10 shops, 11 machines on a roof, 12 number panel, 13 a day without contributions, 14 a day (seed = level*100 + 0..99). +16 = round
export const BX = 24;                           // most boxes one square can hold
export const grid = {NX: 80, NZ: 60}; let tall, plate, tc, tt; // NX is centred on x=0, NZ repeats without end
// get(x,z) returns the boxes standing on that square
export function upload(get) {
  const {NX, NZ} = grid, d = new Float32Array(NX * BX * 2 * NZ * 4); tall = new Float32Array(NX * NZ); plate = new Float32Array(NX * NZ);
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) (get(x - NX / 2, z) || []).slice(0, BX).forEach((q, k) => {
    const o = (z * NX * BX * 2 + x * BX * 2 + k * 2) * 4, i = z * NX + x; d.set(q.slice(0, 4), o); d.set(q.slice(4), o + 4);
    if (q[6] == 13) plate[i] = Math.max(plate[i], q[5]); else tall[i] = Math.max(tall[i], q[5]);
  });
  for (const t of [tc, tt]) if (t) gl.deleteTexture(t);
  tc = tex(NX * BX * 2, NZ, gl.RGBA32F, gl.RGBA, gl.FLOAT, d); tt = tex(NX, NZ, gl.RGBA32F, gl.RGBA, gl.FLOAT, null);
}
// rise(x,z,height) says for one square [how far it is still under the ground, how many of its lights are on (0 to 1)]
function lift(rise) {
  const {NX, NZ} = grid, d = new Float32Array(NX * NZ * 4); let top = .01;
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const i = z * NX + x, h = tall[i], [down, on] = rise && h ? rise(x - NX / 2, z, h) : [0, 1], y = Math.max(h - down, plate[i]); d.set([y > 0 ? y + .001 : 0, down, on, 0], i * 4); top = Math.max(top, y); }
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, NX, NZ, 0, gl.RGBA, gl.FLOAT, d); return top + .002;
}

const V = {sub: (a, b) => a.map((v, i) => v - b[i]), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], n: a => { const l = Math.hypot(...a); return a.map(v => v / l); }, x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]};
let W = 0, H = 0, fb = [], mip;
export function size(w, h) {
  if (W == w && H == h) return; W = c.width = w; H = c.height = h;
  const target = t => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return {t, f}; };
  fb = [0, 1].map(() => target(tex(w, h, gl.RGBA32F, gl.RGBA, gl.FLOAT, null)));
  mip = target(tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null, gl.LINEAR_MIPMAP_LINEAR)); gl.viewport(0, 0, w, h);
}

// Draws one frame and returns it as a PNG. Only pos and look are needed; the rest has defaults.
// pos, look    camera and the point it looks at          hf       tangent of half the picture width
// shift        moves the picture sideways / up            sun      direction of the sun
// sec, drive   time in seconds, distance driven by cars   T        0 to 1 through the loop of the screens
// rise         see lift()                                 words    solid letters: {i, x, z, y, h, d, on}
// dust         clouds: {x, z, r, h, n, w}                 wash     [light in the cracks, street lamps]
// glow, mist, dawn, city   light burst behind, haze, brightness of the sky and of the windows      expo, vig, fade   picture brightness, dark corners, fade in
// plaza [x0,x1,z0,z1]  open square, cross = row of the cross streets, ape + foc = lens blur, broom = flat view (half width), fan [how far its rays spread, where they are straight], wet = mirror on the square
// fx(ctx, place)  draws sparks on top; place([x,y,z]) gives [pixel x, pixel y, distance]
export async function frame(v, spp) {
  const f = V.n(V.sub(v.look, v.pos)), r = V.n(V.x(f, [0, 1, 0])), u = V.x(r, f), hf = v.hf ?? .45, sh = v.shift || [0, 0];
  for (const q of fb) { gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  gl.useProgram(A.p); f1(A, 'HM', lift(v.rise)); const T = v.T || 0;
  bind(A, 'cells', tc, 1); bind(A, 'tops', tt, 2); bind(A, 'art', artTex(T), 4); bind(A, 'sgn', signTex, 5); bind(A, 'wsd', wordTex, 6);
  f1(A, 'SR', signRows); f1(A, 'T', T); f1(A, 'SEC', v.sec || 0); f1(A, 'DRIVE', v.drive || 0); f1(A, 'BROOM', v.broom || 0); f1(A, 'WET', v.wet || 0); gl.uniform2f(A.u('FAN'), ...(v.fan || [0, 0])); f1(A, 'GLOW', v.glow || 0); f1(A, 'CITY', v.city ?? 1); f1(A, 'MIST', v.mist ?? .024); f1(A, 'DAWN', v.dawn ?? 1); f1(A, 'ape', v.ape || 0); f1(A, 'foc', v.foc || 10);
  gl.uniform2f(A.u('wash'), ...(v.wash || [0, 1])); gl.uniform4f(A.u('plaza'), ...(v.plaza || [0, 0, 0, 0])); i1(A, 'CROSS', v.cross ?? -1);
  gl.uniform2f(A.u('res'), W, H); gl.uniform2f(A.u('fov'), hf, hf * H / W); gl.uniform2f(A.u('shift'), ...sh); gl.uniform3f(A.u('sun'), ...V.n(v.sun));
  gl.uniform3f(A.u('cp'), ...v.pos); gl.uniform3f(A.u('cr'), ...r); gl.uniform3f(A.u('cu'), ...u); gl.uniform3f(A.u('cf'), ...f);
  i1(A, 'NX', grid.NX); i1(A, 'NZ', grid.NZ); i1(A, 'BX', BX);
  const ws = (v.words || []).slice(0, 14), ds = (v.dust || []).filter(d => d.n > .002).slice(0, 9); i1(A, 'NW', ws.length); i1(A, 'NU', ds.length);
  ws.forEach((w, k) => { const q = words[w.i]; gl.uniform4f(A.u(`wa[${k}]`), w.x, w.z, q.wide * w.h / 2, w.d); gl.uniform4f(A.u(`wb[${k}]`), w.y || 0, w.h, q.v0, q.v1); f1(A, `wl[${k}]`, w.on ?? 1); });
  ds.forEach((d, k) => { gl.uniform4f(A.u(`da[${k}]`), d.x, d.z, d.r, d.h); gl.uniform4f(A.u(`db[${k}]`), d.n, d.w || 0, 0, 0); });
  let k = 0;
  for (let i = 0; i < spp; i++) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb[1 - k].f); bind(A, 'prev', fb[k].t, 0); i1(A, 'smp', i); gl.drawArrays(gl.TRIANGLES, 0, 3); k = 1 - k;
    if (i % 2 == 1) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4)); // lets the screen of the computer breathe
  }
  gl.useProgram(C.p); gl.bindFramebuffer(gl.FRAMEBUFFER, mip.f); bind(C, 'a', fb[k].t, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, mip.t); gl.generateMipmap(gl.TEXTURE_2D);
  const place = p => { const d = V.sub(p, v.pos), z = V.dot(d, f); return [(((V.dot(d, r) / z - sh[0]) / hf) * .5 + .5) * W, (.5 - .5 * (V.dot(d, u) / z - sh[1]) / (hf * H / W)) * H, z]; };
  gl.useProgram(B.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); bind(B, 'a', fb[k].t, 0); bind(B, 'b', mip.t, 3); bind(B, 'fx', overlay(v.fx, place), 7);
  f1(B, 'FX', v.fx ? 1 : 0); f1(B, 'fade', v.fade ?? 1); gl.uniform2f(B.u('res'), W, H); f1(B, 'expo', v.expo || 1); f1(B, 'vig', v.vig ?? .5); gl.drawArrays(gl.TRIANGLES, 0, 3);
  return c.toDataURL('image/png');
}

const smooth = () => { for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); };
const fxC = document.createElement('canvas'); let fxT;
function overlay(draw, place) {
  fxC.width = draw ? W : 2; fxC.height = draw ? H : 2; if (draw) { const x = fxC.getContext('2d'); x.globalCompositeOperation = 'lighter'; draw(x, place, W, H); }
  fxT ||= gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, fxT); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fxC); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); smooth(); return fxT;
}

// ---- flat words for signs ----
// setSigns(["a","b"]) returns the width of each word when it is one unit high. Box types 5 and 12 with seed i show word i.
let signTex, signRows = 1; const font = new FontFace('Jost2', 'url(jost.ttf)', {weight: '100 900'}); await font.load(); document.fonts.add(font);
export function setSigns(list, weight = 500) {
  const n = signRows = Math.max(1, list.length), k = document.createElement('canvas'), wide = []; if (n > 40) throw Error('at most 40 words on signs');
  k.width = 2048; k.height = n * 192; const x = k.getContext('2d', {willReadFrequently: true}); x.fillStyle = '#000'; x.fillRect(0, 0, k.width, k.height); x.fillStyle = '#fff'; x.font = `${weight} 150px Jost2`;
  list.forEach((t, i) => { x.letterSpacing = '5px'; const w = x.measureText(t).width + 8; wide[i] = w / 192; x.save(); x.translate(0, i * 192 + 143); x.scale(2048 / w, 1); x.fillText(t, 4, 0); x.restore(); });
  if (signTex) gl.deleteTexture(signTex); signTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, signTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k); smooth(); return wide;
}
setSigns(['']);

// ---- solid letters ----
// setWords([{text, weight, space}]) makes capital letters that stand in the city; returns their width when one unit high.
let wordTex, words = [];
function edt(g, w, h) { // distance to the nearest zero, exact (Felzenszwalb)
  const n = Math.max(w, h), v = new Int32Array(n), z = new Float64Array(n + 1), f = new Float64Array(n), d = new Float64Array(n);
  const run = (len, at, step) => { for (let q = 0; q < len; q++) f[q] = g[at + q * step]; let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < len; q++) { let s; do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; } for (let q = 0; q < len; q++) g[at + q * step] = d[q]; };
  for (let x = 0; x < w; x++) run(h, x, w); for (let y = 0; y < h; y++) run(w, y * w, 1); return g;
}
const J = {w: .56}; // the J of the font hangs below the ground, so it is drawn here
export function setWords(list) {
  const h = 512, k = document.createElement('canvas'), x = k.getContext('2d', {willReadFrequently: true}), parts = []; words = []; let widest = 0;
  for (const {text, weight = 700, space = 0} of list) { const px = h * .96 / .70; x.font = `${weight} ${px}px Jost2`; x.letterSpacing = `${space * h}px`; parts.push({text, font: x.font, space, px, hook: text[0] === 'J', w: Math.ceil(x.measureText(text[0] === 'J' ? text.slice(1) : text).width - space * h + h * .06 + (text[0] === 'J' ? h * J.w : 0))}); widest = Math.max(widest, parts.at(-1).w); }
  const S = 4, tw = Math.ceil(widest / S), th = h / S, all = new Float32Array(tw * th * parts.length);
  parts.forEach((p, i) => { // every word fills its row; distances are measured in word heights
    k.width = p.w; k.height = h; x.fillStyle = '#000'; x.fillRect(0, 0, p.w, h); x.fillStyle = '#fff'; x.font = p.font; x.letterSpacing = `${p.space * h}px`; if (p.hook) { const s = .205 * h, r = .24 * h, X = (.03 + J.w - .10) * h - s / 2 - r, Y = h - r - s / 2; x.strokeStyle = '#fff'; x.lineWidth = s; x.beginPath(); x.moveTo(X + r, .04 * h); x.lineTo(X + r, Y); x.arc(X, Y, r, 0, Math.PI * .64); x.stroke(); }
    x.fillText(p.hook ? p.text.slice(1) : p.text, h * (.03 + (p.hook ? J.w : 0)), h);
    const a = x.getImageData(0, 0, p.w, h).data, o = new Float64Array(p.w * h), n = new Float64Array(p.w * h); for (let j = 0; j < o.length; j++) { const on = a[j * 4] > 127; o[j] = on ? 0 : 1e20; n[j] = on ? 1e20 : 0; }
    edt(o, p.w, h); edt(n, p.w, h);
    const at = (X, Y) => { X = Math.min(p.w - 1, Math.max(0, X)); Y = Math.min(h - 1, Math.max(0, Y)); const x0 = Math.floor(X), y0 = Math.floor(Y), x1 = Math.min(p.w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1), g = (a, b) => { const j = b * p.w + a; return Math.sqrt(o[j]) - Math.sqrt(n[j]); }, u = X - x0, v = Y - y0; return (g(x0, y0) * (1 - u) + g(x1, y0) * u) * (1 - v) + (g(x0, y1) * (1 - u) + g(x1, y1) * u) * v; };
    for (let Y = 0; Y < th; Y++) for (let X = 0; X < tw; X++) all[(i * th + Y) * tw + X] = at((X + .5) / tw * p.w - .5, (Y + .5) / th * h - .5) / h;
    words[i] = {wide: p.w / h, v0: (i * th + .5) / (th * parts.length), v1: ((i + 1) * th - .5) / (th * parts.length)};
  });
  if (wordTex) gl.deleteTexture(wordTex); wordTex = tex(tw, th * Math.max(1, parts.length), gl.R32F, gl.RED, gl.FLOAT, parts.length ? all : new Float32Array(tw * th), gl.LINEAR); return words.map(w => w.wide);
}
setWords([{text: 'A'}]);

// ---- lit window pictures (screens.js) ----
export const TW = 64, TILES = 32; const A8 = new Float32Array(TW * TW * TILES * 4); let tiles = {}, aT;
// {index:{draw,cols,rows}}: which picture is on which screen of this world
export const setScreens = t => { tiles = t; };
function artTex(T) {
  for (const k in tiles) { const {draw, cols, rows} = tiles[k]; for (let y = 0; y < rows && y < TW; y++) for (let x = 0; x < cols && x < TW; x++) { const q = draw(x, y, cols, rows, T), o = ((k * TW + y) * TW + x) * 4; A8[o] = q[0]; A8[o + 1] = q[1]; A8[o + 2] = q[2]; A8[o + 3] = 1; } }
  aT ||= tex(TW, TW * TILES, gl.RGBA32F, gl.RGBA, gl.FLOAT, null); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, aT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TW, TW * TILES, 0, gl.RGBA, gl.FLOAT, A8); return aT;
}
