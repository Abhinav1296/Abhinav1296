// The slim pictures a reader clicks in the README, one per project: name, number and a glance at the building.
// Cut from the first frame of the project's own loop, so they always show the building as it is.
// This runs inside the browser page. at = [middle x, middle y, width] of the building in that frame, as parts of its width and height.
export async function drawBar({ src, name, number, phone, at }) {
  const f = new FontFace('Jost', 'url(/scene/jost.ttf)', { weight: '100 900' }); await f.load(); document.fonts.add(f);
  const im = new Image(); im.src = src; await im.decode();
  const w = phone ? 800 : 1400, h = phone ? 168 : 132, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d');
  g.beginPath(); g.roundRect(0, 0, w, h, phone ? 22 : 18); g.clip();
  g.fillStyle = '#14110e'; g.fillRect(0, 0, w, h);
  // the building in the middle of the right half, its neighbours fading into the dark on both sides
  const pw = phone ? 420 : 760, bw = phone ? 215 : 300, mid = w - (phone ? 175 : 330), k = bw / (at[2] * im.width), W = pw / k, H = h / k; g.imageSmoothingQuality = 'high';
  g.drawImage(im, at[0] * im.width - W / 2, at[1] * im.height - H / 2, W, H, mid - pw / 2, 0, pw, h);
  let s = g.createLinearGradient(mid - pw / 2, 0, mid + pw / 2, 0); for (const [p, a] of [[0, 1], [.14, .95], [.27, .72], [.33, 0], [.67, 0], [.73, .72], [.86, .95], [1, 1]]) s.addColorStop(p, `rgba(20,17,14,${a})`); g.fillStyle = s; g.fillRect(mid - pw / 2 - 1, 0, pw + 2, h);
  // light on the glass: a soft sheen above, a thin gold edge below
  s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(255,232,196,.11)'); s.addColorStop(.42, 'rgba(255,232,196,.02)'); s.addColorStop(.43, 'rgba(255,232,196,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(240,180,92,.95)'); s.addColorStop(.55, 'rgba(240,180,92,.35)'); s.addColorStop(1, 'rgba(240,180,92,.8)'); g.fillStyle = s; g.fillRect(0, h - 3, w, 3);
  g.textBaseline = 'alphabetic'; const x = phone ? 34 : 40;
  const fit = (t, size, weight, max) => { do g.font = `${weight} ${size}px Jost`; while (g.measureText(t).width > max && (size -= 1) > 12); };
  if (phone) {
    fit(name, 56, 600, 400); g.fillStyle = '#f6eee1'; g.fillText(name, x, number ? 80 : 104);
    if (number) { fit(number, 38, 500, 380); g.fillStyle = '#f0b45c'; g.fillText(number, x, 130); }
  } else {
    fit(name, 50, 600, 330); g.fillStyle = '#f6eee1'; g.fillText(name, x, 82);
    if (number) { fit(number, 38, 500, 270); g.fillStyle = '#f0b45c'; g.fillText(number, 400, 80); }
  }
  return c.toDataURL('image/webp', .92);
}
