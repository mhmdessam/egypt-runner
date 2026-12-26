// ===== Drawing helpers =====
const W = 540; // design width; everything scales from it
const TAU = Math.PI * 2;
const OL = '#2b1a1c';
const FONT = 'Lalezar, "Cairo", "Segoe UI", Tahoma, sans-serif';
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
function paint(c, fill, stroke, lw) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(); }
}
function rr(c, x, y, w, h, r, fill, stroke, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); paint(c, fill, stroke, lw); }
function el(c, x, y, rx, ry, fill, stroke, lw, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); paint(c, fill, stroke, lw); }
function poly(c, pts, fill, stroke, lw) {
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath(); paint(c, fill, stroke, lw);
}
function pth(c, d, fill, stroke, lw) {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(p); }
  return p;
}
function lg(c, x0, y0, x1, y1, ...st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; }
function txt(c, s, x, y, size, fill, stroke, lw, max) {
  c.save(); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.font = `${size}px ${FONT}`;
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.strokeText(s, x, y, max); }
  c.fillStyle = fill; c.fillText(s, x, y, max); c.restore();
}
function starPath(c, x, y, r, r2, n, rot) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r2 : r; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); }
  c.closePath();
}

// ===== The hero =====
const SK = '#e59b62', SK2 = '#c87a44', HAIR = '#1f191b';

const LENS = 'M-18-27Q0-32 18-27Q29-20 30-4Q27 16 14 25Q0 30-14 25Q-27 16-30-4Q-29-20-18-27Z';

// Head, centred on the face. About 160 wide and 240 tall. ex: run | jump | scared | cheer
function headFront(c, ex, t) {
  c.lineJoin = c.lineCap = 'round';
  for (const s of [-1, 1]) { el(c, s * 76, 6, 14, 23, SK, OL, 5, s * -.12); el(c, s * 77, 8, 6, 13, SK2, 0, 0, s * -.12); }
  pth(c, 'M-77 6C-86-50-82-98-46-122C-16-142 40-142 62-114C86-88 86-44 77 6Z', HAIR, OL, 5);
  // faded sides
  pth(c, 'M-77 6C-81-20-81-44-76-62L-62-50L-66 10Z', '#4a3a36'); pth(c, 'M77 6C81-20 81-44 76-62L62-50L66 10Z', '#4a3a36');
  pth(c, 'M-68-34C-66-68-40-74 0-74C40-74 66-68 68-34L71 20C71 72 42 110 0 110C-42 110-71 72-71 20Z', lg(c, -70, 0, 70, 20, '#f2ae76', SK, '#d4854c'));
  // swept-back fringe
  pth(c, 'M-70-26C-74-56-62-70-42-70C-14-80 26-78 50-68C66-60 69-44 70-26C82-58 82-94 60-112C32-138-28-138-54-114C-80-92-80-54-70-26Z', HAIR);
  c.strokeStyle = '#54484c'; c.lineWidth = 3.5;
  for (const [a, b, d, e] of [[-46, -74, -48, -104], [-28, -78, -26, -118], [-8, -80, 0, -124], [12, -80, 26, -122], [32, -76, 46, -112], [48, -70, 62, -98]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a - 8, (b + e) / 2, d, e); c.stroke(); }
  // beard
  const drop = ex === 'run' ? 0 : ex === 'scared' ? 8 : 6;
  pth(c, `M-72 0C-70 22-64 38-50 34C-40 30-38 38-32 38C-18 27-6 31 0 35C6 31 18 27 32 38C38 38 40 30 50 34C64 38 70 22 72 0C80 62 54 ${120 + drop} 0 ${121 + drop}C-54 ${120 + drop}-80 62-72 0Z`, '#33241f', OL, 4);
  c.lineWidth = 2;
  for (let i = 0; i < 34; i++) { // a little grey on the chin
    const a = (i * 137.5) % 100 / 100 * 2 - 1, x = a * 44, y = 90 + ((i * 53) % 26) - Math.abs(a) * 14 + drop * .6;
    c.strokeStyle = i % 3 ? '#6d5a52' : '#b9ada6'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + a * 3, y + 6); c.stroke();
  }
  // mouth
  let m;
  if (ex === 'run') {
    pth(c, 'M-40 50C-22 60 22 60 40 48C36 80 18 88 0 88C-18 88-36 80-40 50Z', SK2);
    m = pth(c, 'M-35 52C-18 60 18 60 35 50C30 74 16 80 0 80C-16 80-30 74-35 52Z', '#7a1f28', OL, 3);
    c.save(); c.clip(m); pth(c, 'M-36 48C-18 58 18 58 36 46L30 68C16 74-16 74-30 68Z', '#fff');
    c.strokeStyle = '#d5d9e2'; c.lineWidth = 1.5; for (const x of [-20, -10, 0, 10, 20]) { c.beginPath(); c.moveTo(x, 52); c.lineTo(x, 74); c.stroke(); } c.restore();
  } else if (ex === 'scared') {
    const w = Math.sin(t * 30) * 2;
    el(c, w, 72, 25, 25, '#6b1620', OL, 4); el(c, w, 88, 14, 8, '#e2606b');
    c.save(); c.beginPath(); c.ellipse(w, 72, 23, 23, 0, 0, TAU); c.clip(); c.fillStyle = '#fff'; c.fillRect(-26, 46, 52, 12); c.restore();
  } else {
    m = pth(c, 'M-40 46C-18 54 18 54 40 44C40 84 20 104 0 104C-20 104-40 84-40 46Z', '#7a1420', OL, 4);
    c.save(); c.clip(m); el(c, 0, 102, 24, 17, '#ee6a72'); pth(c, 'M-42 42C-18 52 18 52 42 40L36 60C16 66-16 66-36 60Z', '#fff'); c.restore();
  }
  // nose
  pth(c, 'M-8-6C-12 10-21 20-15 29C-8 36 8 36 15 29C21 20 12 10 8-6Z', '#e8a068'); pth(c, 'M-16 25C-10 37 10 37 16 25', 0, SK2, 4); el(c, -3, 16, 5, 8, '#f9c594');
  // brows and glasses
  const up = ex === 'run' ? 0 : ex === 'scared' ? -14 : -8, gy = ex === 'scared' ? 14 : -8;
  c.lineWidth = 9; c.strokeStyle = '#2c1f1e';
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 14, -44 + up + (ex === 'scared' ? -8 : 2)); c.quadraticCurveTo(s * 36, -56 + up, s * 58, -42 + up + (ex === 'scared' ? 6 : 0)); c.stroke(); }
  if (ex === 'scared') for (const s of [-1, 1]) { el(c, s * 32, -16, 18, 21, '#fff', OL, 4); el(c, s * 30 + Math.sin(t * 24) * 2, -12, 6, 7, '#23140f'); }
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 35, gy);
    c.globalAlpha = ex === 'scared' ? .82 : 1; pth(c, LENS, lg(c, -20, -28, 14, 28, '#3f6f8c', '#1d2a3a', '#4b4549')); c.globalAlpha = 1;
    c.save(); c.clip(new Path2D(LENS)); poly(c, [-30, 10, 4, -34, 18, -34, -24, 22], 'rgba(170,220,245,.35)'); c.restore();
    pth(c, LENS, 0, '#8f6518', 7); pth(c, LENS, 0, '#f0c75c', 4); c.restore();
  }
  c.strokeStyle = '#e8b94b'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-7, gy - 10); c.quadraticCurveTo(0, gy - 18, 7, gy - 10); c.moveTo(-64, gy - 8); c.lineTo(-76, gy - 12 + (gy > 0 ? -6 : 0)); c.moveTo(64, gy - 8); c.lineTo(76, gy - 12 + (gy > 0 ? -6 : 0)); c.stroke();
  if (ex === 'cheer') { const k = .6 + Math.abs(Math.sin(t * 4)) * .6; starPath(c, 52, -24, 15 * k, 4 * k, 4, 0); paint(c, '#fff'); }
  if (ex === 'scared') { const y = -50 + (t * 90 % 50); pth(c, `M88 ${y}C98 ${y + 14} 96 ${y + 26} 88 ${y + 26}C80 ${y + 26} 78 ${y + 14} 88 ${y}Z`, '#7fd4ff', '#2f7fb0', 3); }
}
function headBack(c) {
  c.lineJoin = c.lineCap = 'round';
  for (const s of [-1, 1]) el(c, s * 77, 6, 13, 22, SK, OL, 5, s * -.12);
  pth(c, 'M-72 0C-74 60-48 104 0 104C48 104 74 60 72 0Z', '#33241f', OL, 5);
  pth(c, 'M-50 40L-40 112L40 112L50 40Z', SK2);
  pth(c, 'M-77 8C-86-50-82-98-46-122C-16-142 40-142 62-114C86-88 86-44 77 8C72 44 50 66 0 66C-50 66-72 44-77 8Z', HAIR, OL, 5);
  pth(c, 'M-74 12C-68 42-48 60 0 60C48 60 68 42 74 12C60 34 36 42 0 42C-36 42-60 34-74 12Z', '#4a3a36');
  c.strokeStyle = '#4c4145'; c.lineWidth = 4;
  for (const x of [-46, -28, -10, 10, 28, 46]) { c.beginPath(); c.moveTo(x * .8, -118 + Math.abs(x) * .35); c.quadraticCurveTo(x * 1.25, -60, x * .9, 4); c.stroke(); }
  c.strokeStyle = '#f0c75c'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 86, -14); c.lineTo(s * 74, -8); c.stroke(); }
}
function limb(c, p, w, col) {
  c.lineCap = c.lineJoin = 'round';
  const line = () => { c.beginPath(); c.moveTo(p[0], p[1]); p.length > 4 ? c.quadraticCurveTo(p[2], p[3], p[4], p[5]) : c.lineTo(p[2], p[3]); c.stroke(); };
  c.strokeStyle = OL; c.lineWidth = w + 7; line(); c.strokeStyle = col; c.lineWidth = w; line();
}
function shoe(c, x, y, sole) {
  if (sole) { el(c, x, y - 6, 13, 20, '#d9dee8', OL, 4); el(c, x, y - 6, 7, 13, '#e2463f'); return; }
  rr(c, x - 16, y - 18, 32, 24, [13, 13, 7, 7], '#fff', OL, 4); rr(c, x - 15, y - 1, 30, 6, 3, '#e2463f');
}
function gamepad(c, x, y) {
  c.save(); c.translate(x, y);
  pth(c, 'M-44-16C-30-24 30-24 44-16C58-4 62 34 50 38C40 40 34 20 24 18L-24 18C-34 20-40 40-50 38C-62 34-58-4-44-16Z', '#2d2f45', OL, 4);
  rr(c, -16, -14, 32, 14, 4, '#54e0ff'); el(c, -30, 0, 8, 8, '#4a4d6b'); for (const [a, b, k] of [[30, -7, '#ffd23f'], [37, 0, '#ff5d73'], [30, 7, '#4be08a'], [23, 0, '#b58cff']]) el(c, a, b, 3.6, 3.6, k);
  c.restore();
}
// Whole body, feet at 0,0, about 325 tall. o: {view, pose, ex, t, ph}
function hero(c, o) {
  const { pose, t } = o, back = o.view === 'back', ph = o.ph || 0;
  c.save();
  if (pose === 'slide') {
    for (const s of [-1, 1]) { limb(c, [s * 14, -52, s * 20, -80, s * 22, -84], 24, '#3b6fb5'); shoe(c, s * 23, -84, true); }
    for (const s of [-1, 1]) { limb(c, [s * 30, -34, s * 62, -30], 22, '#fff'); limb(c, [s * 58, -30, s * 84, -12], 16, SK); el(c, s * 87, -11, 10, 10, SK, OL, 4); }
    pth(c, 'M-36-22C-38-60-28-72 0-72C28-72 38-60 36-22Z', '#fff', OL, 4);
    c.translate(0, -46); c.rotate(Math.sin(t * 12) * .05); c.scale(.56, .5); headFront(c, 'cheer', t); c.restore(); return;
  }
  let hop = 0, rot = 0;
  const J = {};
  for (const s of [-1, 1]) {
    let k, f, e, h, sole = 0;
    if (pose === 'run') {
      const a = Math.sin(ph + (s > 0 ? 0 : Math.PI)), l = Math.max(0, a), b = -a;
      k = [s * 21, -52 - l * 16]; f = [s * 15, -2 - l * 50]; sole = l > .3;
      e = [s * 58, -146 + b * 6]; h = [s * (54 - Math.max(0, b) * 20), -122 - Math.max(0, b) * 38 + Math.max(0, -b) * 14];
      hop = -Math.abs(Math.cos(ph)) * 9; rot = Math.sin(ph) * .035;
    } else if (pose === 'jump') { k = [s * 34, -74 + (s > 0 ? 0 : -8)]; f = [s * 22, -38 + (s > 0 ? 10 : -8)]; e = [s * 62, -196]; h = [s * 72, -238]; sole = back; }
    else if (pose === 'scared') { const w = Math.sin(t * 34) * 3; k = [s * 12, -50]; f = [s * 22, -2]; e = [s * 62, -160]; h = [s * 56 + w, -214]; rot = Math.sin(t * 26) * .03; }
    else if (pose === 'cheer') { const w = Math.sin(t * 9 + s); hop = -Math.abs(Math.sin(t * 7)) * 34; k = [s * 28, -54]; f = [s * (22 + w * 5), -2]; e = [s * 64, -200 + w * 6]; h = [s * (66 + w * 14), -252 + w * 6]; rot = Math.sin(t * 7) * .06; }
    else if (pose === 'pad') { hop = Math.sin(t * 2.4) * 3; k = [s * 24, -52]; f = [s * 26, -2 - hop]; e = [s * 60, -138]; h = [s * 38, -126]; }
    else { hop = Math.sin(t * 2.4) * 3; k = [s * 20, -52]; f = [s * 22, -2 - hop]; e = s > 0 ? [66, -190] : [-64, -136]; h = s > 0 ? [74 + Math.sin(t * 8) * 9, -240] : [-34, -108]; }
    J[s] = { k, f, e, h, sole };
  }
  c.translate(0, hop); c.rotate(rot);
  for (const s of [-1, 1]) { const j = J[s]; limb(c, [s * 17, -98, j.k[0], j.k[1], j.f[0], j.f[1] - 12], 27, j.sole ? '#2f5c9c' : '#3f78c4'); shoe(c, j.f[0], j.f[1], j.sole); }
  const arms = () => { for (const s of [-1, 1]) { const j = J[s]; limb(c, [j.e[0] * .95, j.e[1], j.h[0], j.h[1]], 17, SK); el(c, j.h[0], j.h[1], 12, 12, SK, OL, 4); limb(c, [s * 33, -172, s * 33 + (j.e[0] - s * 33) * .75, -172 + (j.e[1] + 172) * .75], 25, '#f7f9ff'); } };
  if (pose !== 'pad') arms();
  pth(c, 'M-36-112L36-112L37-86Q0-78-37-86Z', '#3f78c4', OL, 4);
  if (back) { rr(c, -28, -106, 20, 18, 4, '#3568ae'); rr(c, 8, -106, 20, 18, 4, '#3568ae'); }
  pth(c, 'M-15-200L15-200L17-178Q0-164-17-178Z', SK2, OL, 4);
  pth(c, 'M-42-176Q-26-188-15-186Q0-172 15-186Q26-188 42-176L36-104Q0-96-36-104Z', lg(c, -40, 0, 42, 0, '#fff', '#fbfcff', '#cfd8ea'), OL, 4);
  c.strokeStyle = '#c3cde0'; c.lineWidth = 3; c.beginPath(); c.moveTo(22, -118); c.quadraticCurveTo(12, -124, 6, -118); c.moveTo(-24, -128); c.quadraticCurveTo(-14, -130, -8, -124); c.stroke();
  if (pose === 'pad') { arms(); gamepad(c, 0, -122); for (const s of [-1, 1]) el(c, s * 44, -118, 10, 12, SK, OL, 3); }
  c.translate(0, -250); c.scale(.6, .6); c.rotate(pose === 'idle' || pose === 'pad' ? Math.sin(t * 1.8) * .05 : -rot * 2);
  back ? headBack(c) : headFront(c, o.ex || 'run', t);
  c.restore();
}

// ===== Sprites: 100px per world unit, drawn once and cached =====
const SP = {}, cache = {};
const RES = 2.4;
function def(name, w, h, fn) { SP[name] = { w, h, fn }; }
function spr(name) {
  let s = cache[name];
  if (!s) { const d = SP[name], c = mk(d.w * 100 * RES, d.h * 100 * RES), x = c.getContext('2d'); x.scale(RES, RES); x.lineJoin = x.lineCap = 'round'; d.fn(x, d.w * 100, d.h * 100); s = cache[name] = { c, w: d.w, h: d.h }; }
  return s;
}
const wheel = (c, x, y, r) => { el(c, x, y, r, r, '#24242c', OL, 3); el(c, x, y, r * .5, r * .5, '#c9ced8'); };

// jump over these
def('crate', .95, .62, (c, w, h) => {
  for (let i = 0; i < 9; i++) el(c, 12 + i * 9, 18 + (i % 2) * -5, 10, 10, i % 3 ? '#ff9a2e' : '#ffb347', '#b4560f', 2);
  rr(c, 4, 20, w - 8, h - 22, 4, '#c98a4b', OL, 4); for (let i = 0; i < 3; i++) rr(c, 7, 24 + i * 12, w - 14, 8, 2, '#e3aa67'); for (const x of [8, w / 2 - 4, w - 16]) rr(c, x, 21, 8, h - 25, 2, '#a86c34');
});
def('barrier', .96, .64, (c, w, h) => {
  for (const x of [12, w - 22]) rr(c, x, 14, 10, h - 16, 3, '#8b919e', OL, 3);
  for (const y of [8, 34]) { rr(c, 2, y, w - 4, 19, 5, '#fff', OL, 4); c.save(); c.beginPath(); c.roundRect(4, y + 2, w - 8, 15, 3); c.clip(); for (let i = -1; i < 6; i++) poly(c, [i * 22, y + 19, i * 22 + 11, y + 19, i * 22 + 23, y, i * 22 + 12, y], '#ea3f3a'); c.restore(); }
  for (const x of [17, w - 17]) el(c, x, 8, 6, 6, '#ffb52e', OL, 3);
});
def('cones', .95, .6, (c, w, h) => { for (const x of [20, 48, 76]) { poly(c, [x - 6, 6, x + 6, 6, x + 16, h - 8, x - 16, h - 8], '#ff7a2b', OL, 3); poly(c, [x - 9, 20, x + 9, 20, x + 12, 32, x - 12, 32], '#fff'); rr(c, x - 19, h - 10, 38, 8, 3, '#e05a14', OL, 3); } });
def('jars', .95, .64, (c, w, h) => { for (const [x, k] of [[20, '#c9743d'], [48, '#e08f4f'], [76, '#b9632f']]) { pth(c, `M${x - 7} 8L${x + 7} 8L${x + 6} 16C${x + 20} 24 ${x + 17} 50 ${x + 8} ${h - 3}L${x - 8} ${h - 3}C${x - 17} 50 ${x - 20} 24 ${x - 6} 16Z`, k, OL, 3.5); c.strokeStyle = '#ffe0a8'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 13, 32); c.lineTo(x - 6, 27); c.lineTo(x, 33); c.lineTo(x + 6, 27); c.lineTo(x + 13, 32); c.stroke(); } });
def('rocks', .96, .6, (c, w, h) => { pth(c, `M4 ${h - 3}L10 24L28 10L46 20L50 ${h - 3}Z`, '#c79a5e', OL, 4); pth(c, `M36 ${h - 3}L44 18L66 6L88 24L92 ${h - 3}Z`, '#ddb278', OL, 4); pth(c, `M66 8L72 30L90 ${h - 5}L86 26Z`, '#b98a4e'); pth(c, `M28 12L32 32L46 ${h - 5}L45 22Z`, '#aa7d45'); });
def('fish', .95, .6, (c, w, h) => { for (let i = 0; i < 4; i++) { c.save(); c.translate(18 + i * 20, 18); c.rotate(-.5 + i * .25); el(c, 0, 0, 15, 8, '#8fd0e8', OL, 3); poly(c, [12, 0, 22, -8, 22, 8], '#6fb4d2', OL, 2); el(c, -8, -2, 2, 2, OL); c.restore(); } rr(c, 4, 24, w - 8, h - 27, 4, '#3f8f9e', OL, 4); rr(c, 8, 29, w - 16, 9, 2, '#66b9c6'); rr(c, 8, 43, w - 16, 9, 2, '#66b9c6'); });
def('neonbar', .96, .62, (c, w, h) => { for (const x of [10, w - 20]) rr(c, x, 12, 10, h - 14, 3, '#3a3d63', OL, 3); rr(c, 3, 8, w - 6, 30, 8, '#1d1b45', '#ff4fa3', 5); for (let i = 0; i < 4; i++) poly(c, [14 + i * 19, 31, 23 + i * 19, 15, 32 + i * 19, 31, 27 + i * 19, 31, 23 + i * 19, 24, 19 + i * 19, 31], '#54f0ff'); });

// slide under these: solid from .8 up to 1.5
function gate(c, w, h, post, board) { for (const x of [1, w - 10]) rr(c, x, 6, 9, h - 7, 3, post, OL, 3); board(); }
const downs = (c, w, y, k) => { for (let i = 0; i < 3; i++) { const x = w / 2 + (i - 1) * 24; poly(c, [x - 8, y, x, y + 8, x + 8, y, x + 8, y + 5, x, y + 13, x - 8, y + 5], k); } };
def('hang0', 1, 1.55, (c, w, h) => gate(c, w, h, '#8a5a35', () => { rr(c, 2, 6, w - 4, 62, 6, '#ffd23f', OL, 4); rr(c, 7, 11, w - 14, 52, 4, '#d9342f'); txt(c, 'وطّي راسك', w / 2, 32, 23, '#fff', 0, 0, w - 18); downs(c, w, 47, '#ffd23f'); }));
def('hang1', 1, 1.55, (c, w, h) => gate(c, w, h, '#c79a5e', () => { rr(c, 0, 5, w, 64, 4, '#e2bb80', OL, 4); rr(c, 4, 9, w - 8, 9, 2, '#c99a59'); el(c, w / 2, 34, 13, 8, '#fff', '#1c5a77', 4); el(c, w / 2, 34, 5, 5, '#1c5a77'); c.strokeStyle = '#1c5a77'; c.lineWidth = 4; c.beginPath(); c.moveTo(w / 2 + 4, 43); c.lineTo(w / 2 + 14, 50); c.stroke(); for (const x of [18, w - 18]) poly(c, [x, 26, x + 7, 40, x - 7, 40], '#c4542d'); downs(c, w, 53, '#1c5a77'); }));
def('hang2', 1, 1.55, (c, w, h) => gate(c, w, h, '#7b4a2b', () => { rr(c, 0, 6, w, 14, 4, '#9a6238', OL, 4); for (let i = 0; i < 4; i++) { const x = 3 + i * 24; pth(c, `M${x} 18L${x + 22} 18L${x + 22} 66L${x + 11} 56L${x} 66Z`, ['#ff5a4e', '#ffd23f', '#1fa7b8', '#ff8a3c'][i], OL, 3.5); } downs(c, w, 32, '#fff'); }));
def('hang3', 1, 1.55, (c, w, h) => gate(c, w, h, '#4a4d78', () => { rr(c, 2, 6, w - 4, 62, 8, '#171438', '#54f0ff', 5); txt(c, 'وطّي', w / 2, 30, 32, '#ff6ab8', 0, 0, w - 18); downs(c, w, 48, '#ffe45c'); }));

// go around these
def('microbus', 1.06, 1.5, (c, w, h) => {
  for (const x of [8, w - 26]) rr(c, x, h - 22, 18, 21, 5, '#24242c', OL, 3);
  rr(c, 8, 4, w - 16, 14, 6, '#c9ced8', OL, 4); rr(c, 3, 12, w - 6, h - 24, 14, lg(c, 0, 0, w, 0, '#fff', '#fff', '#d3dbe8'), OL, 4);
  rr(c, 10, 22, w - 20, 46, 9, lg(c, 0, 22, 0, 68, '#bfeaff', '#4d8fb8'), OL, 4); poly(c, [22, 66, 48, 24, 60, 24, 34, 66], 'rgba(255,255,255,.5)');
  rr(c, 5, 78, w - 10, 13, 0, '#2f7de0'); el(c, 21, 104, 10, 10, '#fff6c9', OL, 4); el(c, w - 21, 104, 10, 10, '#fff6c9', OL, 4);
  rr(c, 36, 97, w - 72, 15, 4, '#3c414e'); rr(c, 2, 119, w - 4, 12, 5, '#9aa3b3', OL, 3); rr(c, 38, 117, w - 76, 14, 2, '#fff', OL, 2); txt(c, 'مصر', w / 2, 125, 12, '#1b1b22'); el(c, w / 2, 40, 0, 0);
});
def('taxi', 1.06, 1.12, (c, w, h) => {
  for (const x of [8, w - 26]) rr(c, x, h - 20, 18, 19, 5, '#24242c', OL, 3);
  rr(c, 33, 2, w - 66, 17, 4, '#ffd23f', OL, 3); txt(c, 'تاكسي', w / 2, 11, 14, '#1b1b22');
  pth(c, `M18 52L28 20Q30 17 36 17L${w - 36} 17Q${w - 30} 17 ${w - 28} 20L${w - 18} 52Z`, '#f3f6fb', OL, 4); pth(c, `M25 50L33 24L${w - 33} 24L${w - 25} 50Z`, lg(c, 0, 22, 0, 52, '#bfeaff', '#4d8fb8')); poly(c, [38, 50, 52, 24, 60, 24, 46, 50], 'rgba(255,255,255,.5)');
  rr(c, 3, 46, w - 6, 48, 12, '#fff', OL, 4); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) rr(c, 6 + i * 7.8, 82 + j * 5, 7.8, 5, 0, '#1b1b22');
  el(c, 19, 66, 9, 8, '#fff6c9', OL, 4); el(c, w - 19, 66, 9, 8, '#fff6c9', OL, 4); rr(c, 35, 60, w - 70, 13, 4, '#3c414e');
});
def('tuktuk', .98, 1.32, (c, w, h) => {
  for (const x of [6, w - 20]) rr(c, x, h - 24, 14, 23, 5, '#24242c', OL, 3);
  pth(c, `M12 40Q14 6 ${w / 2} 6Q${w - 14} 6 ${w - 12} 40L${w - 6} ${h - 18}L6 ${h - 18}Z`, '#e0352f', OL, 4); pth(c, `M8 34Q12 4 ${w / 2} 4Q${w - 12} 4 ${w - 8} 34Z`, '#ffd23f', OL, 4);
  pth(c, `M18 38L${w - 18} 38L${w - 15} 72L15 72Z`, lg(c, 0, 38, 0, 72, '#c6efff', '#4d8fb8'), OL, 4); poly(c, [28, 70, 44, 40, 54, 40, 38, 70], 'rgba(255,255,255,.5)');
  el(c, w / 2, 92, 13, 13, '#fff6c9', OL, 4); for (const x of [18, w - 18]) el(c, x, 86, 6, 6, '#ffb52e', OL, 3); rr(c, w / 2 - 7, h - 22, 14, 21, 6, '#24242c', OL, 3); rr(c, w / 2 - 12, h - 28, 24, 11, 5, '#b02520', OL, 3);
  for (let i = 0; i < 5; i++) el(c, 22 + i * 13.5, 24, 3.5, 3.5, ['#2f7de0', '#1fae6a', '#e0352f'][i % 3]);
});
def('camel', 1.12, 1.45, (c, w, h) => {
  const k = '#d9a05b', k2 = '#b97f40';
  for (const [x, q] of [[34, k2], [84, k2], [24, k], [74, k]]) { rr(c, x, 78, 13, 62, 6, q, OL, 3.5); rr(c, x - 1, 133, 16, 10, 4, '#7a5028', OL, 3); }
  pth(c, 'M16 88C10 62 26 56 38 58C42 36 66 34 72 58C92 54 102 68 98 90C86 102 28 104 16 88Z', k, OL, 4);
  pth(c, 'M34 58C40 34 68 32 76 58L82 84L30 86Z', '#d9342f', OL, 3.5); c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.beginPath(); c.moveTo(34, 68); c.lineTo(44, 62); c.lineTo(54, 68); c.lineTo(64, 62); c.lineTo(78, 68); c.moveTo(32, 80); c.lineTo(81, 78); c.stroke();
  pth(c, 'M22 82C6 76 2 50 10 34L26 34C22 50 26 62 36 66Z', k, OL, 4); pth(c, 'M8 18C14 8 32 8 36 18C44 20 48 30 42 36C34 42 14 42 8 34Z', k, OL, 4); el(c, 11, 13, 4, 7, k, OL, 3);
  el(c, 24, 20, 5, 5, '#fff', OL, 2.5); el(c, 25.5, 21, 2.4, 2.4, OL); c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath(); c.moveTo(42, 32); c.quadraticCurveTo(34, 36, 29, 31); c.stroke();
});
def('block', .98, 1.4, (c, w, h) => {
  poly(c, [4, 18, 18, 4, w - 18, 4, w - 4, 18], '#f3d9a4', OL, 4); rr(c, 3, 17, w - 6, h - 20, 4, lg(c, 0, 0, w, 0, '#e8c285', '#c99655'), OL, 4); c.strokeStyle = '#8f6430'; c.lineWidth = 3.5;
  el(c, w / 2, 44, 17, 10, '#f7ead0', '#8f6430', 3.5); el(c, w / 2, 44, 6, 6, '#1c5a77'); poly(c, [22, 92, 34, 70, 46, 92], '#c4542d', '#8f6430', 3); el(c, 68, 82, 10, 10, '#ffd23f', '#8f6430', 3);
  c.beginPath(); for (let i = 0; i < 2; i++) { c.moveTo(18, 108 + i * 12); for (let j = 0; j < 6; j++) c.lineTo(23 + j * 10, (j % 2 ? 108 : 102) + i * 12); } c.stroke();
});
def('icecart', 1.02, 1.5, (c, w, h) => {
  rr(c, w / 2 - 3, 24, 6, 60, 2, '#e8edf5', OL, 3);
  for (let i = 0; i < 6; i++) pth(c, `M${w / 2} 4L${4 + i * 15.7} 36Q${12 + i * 15.7} 42 ${19.7 + i * 15.7} 36Z`, i % 2 ? '#fff' : '#ff5a7a', OL, 3);
  rr(c, 6, 74, w - 12, 50, 8, '#35c3cf', OL, 4); rr(c, 3, 66, w - 6, 13, 5, '#fff', OL, 4); txt(c, 'آيس كريم', w / 2, 98, 22, '#fff', '#17757f', 5, w - 22);
  for (const x of [26, w - 26]) wheel(c, x, h - 17, 15); for (const [x, k] of [[24, '#ff9ec0'], [38, '#8a5636']]) { poly(c, [x - 6, 54, x + 6, 54, x, 68], '#e2a55a', OL, 2.5); el(c, x, 50, 8, 8, k, OL, 2.5); }
});
def('barrel', .96, 1.2, (c, w, h) => { pth(c, `M12 8L${w - 12} 8Q${w + 2} ${h / 2} ${w - 12} ${h - 4}L12 ${h - 4}Q-2 ${h / 2} 12 8Z`, lg(c, 0, 0, w, 0, '#b9763f', '#d99a5c', '#8e5429'), OL, 4); el(c, w / 2, 10, 36, 8, '#e8b277', OL, 4); for (const y of [34, 84]) rr(c, 4, y, w - 8, 9, 3, '#5d6472', OL, 2.5); c.strokeStyle = '#8e5429'; c.lineWidth = 2.5; for (const x of [28, 48, 68]) { c.beginPath(); c.moveTo(x, 20); c.lineTo(x, h - 8); c.stroke(); } });
def('nightcar', 1.06, 1.12, (c, w, h) => {
  for (const x of [8, w - 26]) rr(c, x, h - 20, 18, 19, 5, '#101018', OL, 3);
  pth(c, `M18 52L28 14Q30 10 36 10L${w - 36} 10Q${w - 30} 10 ${w - 28} 14L${w - 18} 52Z`, '#7a2fd0', OL, 4); pth(c, `M25 50L33 18L${w - 33} 18L${w - 25} 50Z`, lg(c, 0, 18, 0, 52, '#2b3c7a', '#7fb2ff'));
  rr(c, 3, 46, w - 6, 50, 12, lg(c, 0, 46, 0, 96, '#a14cf5', '#5b1fa8'), OL, 4); rr(c, 35, 62, w - 70, 12, 4, '#1b1b2b'); for (const x of [20, w - 20]) { el(c, x, 68, 12, 10, '#fffbd6', '#ffe27a', 4); }
});
def('nightbus', 1.06, 1.55, (c, w, h) => {
  for (const x of [8, w - 26]) rr(c, x, h - 22, 18, 21, 5, '#101018', OL, 3);
  rr(c, 3, 4, w - 6, h - 16, 12, lg(c, 0, 0, 0, h, '#ff5a4e', '#b3263a'), OL, 4); rr(c, 16, 10, w - 32, 19, 4, '#15132c', OL, 3); txt(c, 'التحرير', w / 2, 20, 17, '#ffd23f');
  rr(c, 10, 35, w - 20, 48, 8, lg(c, 0, 35, 0, 83, '#27346b', '#7fb2ff'), OL, 4); poly(c, [24, 81, 48, 37, 58, 37, 34, 81], 'rgba(255,255,255,.3)'); for (const x of [21, w - 21]) el(c, x, 104, 11, 11, '#fffbd6', '#ffe27a', 4); rr(c, 36, 97, w - 72, 14, 4, '#3a1220'); rr(c, 2, 122, w - 4, 11, 5, '#7e8799', OL, 3);
});
def('tire', .96, 1, (c, w, h) => { el(c, 48, 50, 45, 47, '#24242c', OL, 4); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; el(c, 48 + Math.cos(a) * 39, 50 + Math.sin(a) * 41, 5, 5, '#3c3c48'); } el(c, 48, 50, 25, 26, '#c9ced8', OL, 4); el(c, 48, 50, 9, 9, '#6d7484', OL, 3); });
def('orb', .96, 1.1, (c) => { const g = c.createRadialGradient(48, 52, 4, 48, 52, 46); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#ff6ab8'); g.addColorStop(1, '#6a1fd0'); el(c, 48, 54, 44, 46, g, '#ffd0ea', 4); c.strokeStyle = '#fff'; c.lineWidth = 4; for (const r of [.3, 2.2, 4.2]) { c.beginPath(); c.moveTo(48, 54); c.lineTo(48 + Math.cos(r) * 18 - 5, 54 + Math.sin(r) * 18); c.lineTo(48 + Math.cos(r) * 26 + 5, 54 + Math.sin(r) * 26); c.lineTo(48 + Math.cos(r) * 40, 54 + Math.sin(r) * 40); c.stroke(); } });

// pickups
def('coin', .5, .5, c => { el(c, 25, 25, 23, 23, '#ffc62b', '#a8650a', 3.5); el(c, 25, 25, 16, 16, '#ffde6b', '#e09a12', 2.5); poly(c, [25, 14, 36, 34, 14, 34], '#e09a12'); poly(c, [25, 14, 36, 34, 27, 34], '#c67d08'); c.strokeStyle = '#fff8d6'; c.lineWidth = 3; c.beginPath(); c.arc(25, 25, 19.5, 3.4, 4.6); c.stroke(); });
def('star', .8, .8, c => { starPath(c, 40, 42, 36, 17, 5, 0); paint(c, lg(c, 10, 6, 60, 70, '#fff3a0', '#ffc61c', '#ff9d0a'), '#a85a05', 5); starPath(c, 36, 36, 17, 8, 5, 0); paint(c, 'rgba(255,255,255,.45)'); });
def('starOff', .8, .8, c => { starPath(c, 40, 42, 36, 17, 5, 0); paint(c, 'rgba(20,18,60,.55)', 'rgba(255,255,255,.4)', 5); });
const bub = (c, k, k2) => { el(c, 40, 40, 37, 37, lg(c, 0, 0, 80, 80, k, k2), '#fff', 5); el(c, 26, 22, 11, 6, 'rgba(255,255,255,.55)', 0, 0, -.6); };
def('magnet', .8, .8, c => { bub(c, '#ff8d8d', '#c81e4c'); c.lineCap = 'butt'; c.strokeStyle = OL; c.lineWidth = 19; const p = () => { c.beginPath(); c.moveTo(26, 22); c.lineTo(26, 40); c.arc(40, 40, 14, Math.PI, 0, true); c.lineTo(54, 22); c.stroke(); }; p(); c.strokeStyle = '#ff3d4d'; c.lineWidth = 13; p(); c.fillStyle = '#fff'; c.fillRect(19.5, 21, 13, 9); c.fillRect(47.5, 21, 13, 9); });
def('shield', .8, .8, c => { bub(c, '#8fe0ff', '#1668d8'); pth(c, 'M40 15C48 22 56 23 61 23C62 44 54 57 40 65C26 57 18 44 19 23C24 23 32 22 40 15Z', '#fff', OL, 4); pth(c, 'M40 22C46 27 51 28 55 29C55 44 49 53 40 59Z', '#54b8ff'); });
def('x2', .8, .8, c => { bub(c, '#ffe27a', '#f08a12'); txt(c, '٢×', 40, 43, 44, '#fff', OL, 7); });
def('slipper', .9, .9, c => { bub45(c); c.save(); c.translate(45, 45); c.rotate(-.6); pth(c, 'M-14-26C-6-36 10-36 14-24C17-10 10 6 12 20C12 34-10 34-11 20C-11 6-19-12-14-26Z', '#35b0ff', OL, 4); pth(c, 'M-15-14C-6-24 8-24 15-14L11-2C4-10-6-10-12-2Z', '#ff5d73', OL, 3.5); c.restore(); });
function bub45(c) { el(c, 45, 45, 42, 42, 'rgba(120,255,170,.35)', '#eafff2', 4); }
def('slip', .5, .8, c => { c.translate(25, 42); pth(c, 'M-14-26C-6-36 10-36 14-24C17-10 10 6 12 20C12 34-10 34-11 20C-11 6-19-12-14-26Z', '#35b0ff', OL, 4); pth(c, 'M-15-14C-6-24 8-24 15-14L11-2C4-10-6-10-12-2Z', '#ff5d73', OL, 3.5); });
def('heart', .6, .6, c => { pth(c, 'M30 54C8 38 4 26 6 17C9 5 24 4 30 16C36 4 51 5 54 17C56 26 52 38 30 54Z', '#ff3d5a', '#7a0f26', 4); el(c, 18, 18, 6, 4, 'rgba(255,255,255,.7)', 0, 0, -.6); });
def('heartOff', .6, .6, c => { pth(c, 'M30 54C8 38 4 26 6 17C9 5 24 4 30 16C36 4 51 5 54 17C56 26 52 38 30 54Z', 'rgba(20,18,60,.5)', 'rgba(255,255,255,.35)', 4); });
def('lock', .6, .6, c => { c.strokeStyle = '#e6e9f5'; c.lineWidth = 7; c.beginPath(); c.arc(30, 24, 12, Math.PI, 0); c.lineTo(42, 32); c.moveTo(18, 24); c.lineTo(18, 32); c.stroke(); rr(c, 10, 28, 40, 27, 7, '#e6e9f5'); el(c, 30, 39, 4, 4, '#4a4d78'); rr(c, 28, 39, 4, 9, 2, '#4a4d78'); });

// scenery
def('palm', 2.2, 3.6, (c, w, h) => {
  pth(c, `M104 ${h - 2}C100 260 96 170 110 92L122 94C114 170 122 260 128 ${h - 2}Z`, '#a5713f', OL, 4); c.strokeStyle = '#7c4f28'; c.lineWidth = 4; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(104, 116 + i * 22); c.lineTo(120, 122 + i * 22); c.stroke(); }
  for (const [x, y, q] of [[10, 118, 0], [28, 40, 1], [96, 6, 1], [170, 26, 1], [212, 104, 0], [170, 156, 0], [52, 162, 0]]) { const mx = (116 + x) / 2, my = Math.min(90, y) - 26; pth(c, `M114 92Q${mx} ${my} ${x} ${y}Q${mx + 4} ${my + 34} 114 100Z`, q ? '#4cb04a' : '#2f8f43', OL, 3.5); }
  for (const [x, y] of [[104, 104], [116, 110], [126, 102]]) el(c, x, y, 7, 9, '#c4542d', OL, 3);
});
def('tree', 1.8, 2.5, (c, w, h) => { rr(c, 82, 130, 16, h - 132, 4, '#8a5a35', OL, 4); for (const [x, y, r, k] of [[56, 104, 42, '#2f9150'], [124, 104, 42, '#2f9150'], [90, 62, 50, '#46b35f'], [90, 112, 44, '#3aa355']]) el(c, x, y, r, r, k, OL, 4); for (const [x, y, r] of [[56, 104, 38], [124, 104, 38], [90, 64, 46], [90, 112, 40]]) el(c, x, y, r, r, '#3da657'); el(c, 74, 44, 20, 14, '#6fd07c'); for (const [x, y] of [[60, 98], [110, 82], [126, 118], [84, 124]]) el(c, x, y, 6, 6, '#ff5a4e'); });
def('lamp', .8, 3, (c, w, h) => { rr(c, 36, 30, 8, h - 34, 3, '#3a4152', OL, 3); rr(c, 28, h - 22, 24, 20, 4, '#3a4152', OL, 3); poly(c, [22, 14, 58, 14, 50, 44, 30, 44], '#ffe9a0', OL, 4); poly(c, [18, 15, 40, 2, 62, 15], '#3a4152', OL, 3); });
def('kiosk', 1.5, 1.8, (c, w, h) => { rr(c, 14, 40, w - 28, h - 42, 5, '#2f7de0', OL, 4); rr(c, 24, 66, w - 48, 52, 4, '#152a55', OL, 3); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) rr(c, 30 + i * 18, 72 + j * 22, 12, 16, 3, ['#ff5a4e', '#ffd23f', '#4be08a', '#ff9ec0', '#fff'][(i + j * 2) % 5]); for (let i = 0; i < 6; i++) pth(c, `M${6 + i * 23} 36L${29 + i * 23} 36L${29 + i * 23} 56Q${17.5 + i * 23} 68 ${6 + i * 23} 56Z`, i % 2 ? '#fff' : '#ff5a4e', OL, 3); rr(c, 20, 6, w - 40, 32, 6, '#ffd23f', OL, 4); txt(c, 'كشك', w / 2, 23, 27, '#7a1420'); });
for (const [n, s, k, k2, k3] of [['sKoshary', 'كشري', '#d9342f', '#fff', '#ffd23f'], ['sAhwa', 'قهوة', '#1f7a52', '#fff', '#ffd23f'], ['sJuice', 'عصير قصب', '#7cc142', '#fff', '#fff'], ['sFool', 'فول وطعمية', '#f08a12', '#fff', '#fff'], ['sBooks', 'مكتبة', '#2456a8', '#fff', '#ffd23f']])
  def(n, 1.3, 2.3, (c, w, h) => { rr(c, w / 2 - 5, 50, 10, h - 52, 3, '#5d6472', OL, 3); rr(c, 4, 4, w - 8, 56, 10, k, OL, 4); rr(c, 9, 9, w - 18, 46, 7, 0, k3, 3); txt(c, s, w / 2, 33, 34, k2, 0, 0, w - 26); });
for (const [n, s, k, k2] of [['nCinema', 'سينما', '#ff4fa3', '#ffe45c'], ['nCafe', 'كافيه', '#54f0ff', '#ff9ad0'], ['nSahra', 'سهرانين', '#ffe45c', '#54f0ff'], ['nKoshary', 'كشري', '#ff8a3c', '#fff']])
  def(n, 1.4, 2.5, (c, w, h) => { rr(c, w / 2 - 5, 60, 10, h - 62, 3, '#3a3d63', OL, 3); c.shadowColor = k; c.shadowBlur = 26; rr(c, 10, 10, w - 20, 60, 12, '#171438', k, 6); c.shadowColor = k2; txt(c, s, w / 2, 42, 38, k2, 0, 0, w - 38); });
def('minaret', 2.4, 5.4, (c, w, h) => { rr(c, 20, 330, 200, h - 332, 4, '#e8cfa2', OL, 4); pth(c, 'M50 330C46 250 100 232 120 214C140 232 194 250 190 330Z', '#5fb3a8', OL, 4); rr(c, 117, 196, 6, 22, 2, '#ffd23f'); rr(c, 176, 130, 38, 210, 3, '#f3dfb8', OL, 4); rr(c, 168, 124, 54, 14, 4, '#d8b77f', OL, 3); rr(c, 168, 220, 54, 12, 4, '#d8b77f', OL, 3); rr(c, 182, 76, 26, 50, 3, '#f3dfb8', OL, 4); pth(c, 'M180 78C178 56 190 48 195 32C200 48 212 56 210 78Z', '#5fb3a8', OL, 4); for (const x of [40, 88, 136]) pth(c, `M${x} ${h - 40}L${x} 400Q${x} 376 ${x + 16} 368Q${x + 32} 376 ${x + 32} 400L${x + 32} ${h - 40}Z`, '#9c7544', OL, 3); });
def('sphinx', 4.2, 2.9, (c, w, h) => { const k = '#e0b272', k2 = '#b98848'; pth(c, `M110 ${h - 4}C120 150 200 140 300 150C390 160 414 220 412 ${h - 4}Z`, k, OL, 4); pth(c, `M300 152C390 162 414 220 412 ${h - 4}L330 ${h - 4}C350 230 340 180 300 152Z`, k2); rr(c, 8, h - 50, 180, 46, 16, k, OL, 4); pth(c, 'M52 190L62 60C70 18 150 18 160 60L176 196C150 210 80 210 52 190Z', '#d29d58', OL, 4); c.strokeStyle = '#2f7f9a'; c.lineWidth = 6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(60 - i * .8, 100 + i * 20); c.lineTo(76, 98 + i * 20); c.moveTo(146, 98 + i * 20); c.lineTo(166 + i * 2, 100 + i * 20); c.stroke(); } pth(c, 'M76 66C82 46 138 46 144 66L142 130C132 154 90 154 78 130Z', '#efc58a', OL, 4); for (const x of [94, 126]) { el(c, x, 88, 8, 5, '#fff', OL, 3); el(c, x, 88, 3, 3, OL); } c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(98, 126); c.quadraticCurveTo(110, 134, 122, 126); c.stroke(); });
def('column', 1, 3.4, (c, w, h) => { rr(c, 8, h - 24, 84, 22, 3, '#c99655', OL, 4); rr(c, 20, 44, 60, h - 68, 3, lg(c, 20, 0, 80, 0, '#f3d9a4', '#c08c4c'), OL, 4); pth(c, 'M14 14L86 14C82 34 78 44 76 50L24 50C22 44 18 34 14 14Z', '#1f8f9e', OL, 4); rr(c, 8, 3, 84, 14, 3, '#e8c285', OL, 4); for (const [y, k] of [[86, '#c4542d'], [150, '#1f8f9e'], [214, '#ffd23f']]) { rr(c, 22, y, 56, 9, 0, k); poly(c, [38, y + 40, 50, y + 20, 62, y + 40], '#8f6430'); } });
def('tent', 2.6, 1.8, (c, w, h) => { pth(c, `M130 8L250 ${h - 4}L10 ${h - 4}Z`, '#f3ead8', OL, 4); for (const [a, b, d] of [[130, 60, 92], [130, 168, 200]]) poly(c, [a, 10, b, h - 6, d, h - 6], '#c4342f'); pth(c, `M130 50L156 ${h - 4}L104 ${h - 4}Z`, '#3b2420', OL, 3); });
def('cactus', 1, 1.5, (c, w, h) => { rr(c, 38, 10, 26, h - 12, 13, '#3f9b58', OL, 4); pth(c, 'M40 90C14 92 12 70 14 54L28 54C28 68 30 74 40 72Z', '#3f9b58', OL, 4); pth(c, 'M62 76C88 78 88 54 86 40L74 40C74 52 72 58 62 58Z', '#3f9b58', OL, 4); el(c, 51, 10, 9, 7, '#ff6ab8', OL, 3); });
def('felucca', 4.4, 5, (c, w, h) => { rr(c, 196, 60, 9, h - 120, 3, '#7b4a2b', OL, 3); pth(c, `M202 20C330 130 380 280 372 ${h - 90}L206 ${h - 100}Z`, lg(c, 200, 0, 380, 0, '#fff', '#ffd9b0'), OL, 4); pth(c, `M190 130C120 230 90 330 88 ${h - 96}L190 ${h - 102}Z`, '#ffe9cf', OL, 4); pth(c, `M40 ${h - 80}L410 ${h - 80}C396 ${h - 24} 360 ${h - 12} 320 ${h - 10}L120 ${h - 10}C76 ${h - 14} 50 ${h - 40} 40 ${h - 80}Z`, '#2f7de0', OL, 5); rr(c, 48, h - 66, 350, 10, 3, '#ffd23f'); });
def('cruise', 6, 2.2, (c, w, h) => { pth(c, `M10 ${h - 70}L590 ${h - 70}L550 ${h - 8}L60 ${h - 8}Z`, '#fff', OL, 4); rr(c, 70, 74, 450, 78, 6, '#fff6e6', OL, 4); rr(c, 120, 26, 340, 50, 6, '#ffe2bd', OL, 4); for (let i = 0; i < 12; i++) rr(c, 84 + i * 35, 96, 22, 30, 4, '#ffb52e', '#b4560f', 2); for (let i = 0; i < 8; i++) rr(c, 136 + i * 40, 38, 24, 24, 4, '#ffd98a', '#b4560f', 2); rr(c, 30, h - 58, 540, 9, 3, '#e0352f'); });
const GLOW = {};
function glow(k) { if (!GLOW[k]) { const c = GLOW[k] = mk(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, k); g.addColorStop(1, k + '00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return GLOW[k]; }

// ===== Bosses: 420 wide, 380 tall, feet at 0,0 =====
const BOSS = [
  { name: 'التوك توك المجنون', shot: 'tire', low: 'cones', high: 'hang0', hp: 4, draw(c, t, hurt) {
    const w = Math.sin(t * 16) * 4; c.translate(0, w * .6);
    for (const s of [-1, 1]) { rr(c, s * 130 - 26, -84, 52, 82, 16, '#24242c', OL, 6); el(c, s * 130, -44, 12, 20, '#c9ced8'); }
    pth(c, 'M-160-60L-140-250C-120-350 120-350 140-250L160-60Z', lg(c, -160, 0, 160, 0, '#ff5a4e', '#c1211d'), OL, 8); pth(c, 'M-152-240C-130-372 130-372 152-240Z', '#ffd23f', OL, 8);
    for (let i = 0; i < 7; i++) el(c, -108 + i * 36, -276 - Math.sin(i / 6 * Math.PI) * 26, 9, 9, ['#2f7de0', '#1fae6a', '#e0352f'][(i + (t * 6 | 0)) % 3], OL, 3);
    rr(c, -118, -232, 236, 92, 22, '#c6efff', OL, 7); eyes(c, 50, -186, 30, t, hurt); mouthTeeth(c, -84, 84, -112, 46, hurt); for (const s of [-1, 1]) el(c, s * 124, -112, 20, 20, '#fff6c9', OL, 6);
    rr(c, -24, -46, 48, 46, 14, '#24242c', OL, 6);
    for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; c.globalAlpha = 1 - q; for (const s of [-1, 1]) el(c, s * (170 + q * 40), -40 - q * 60, 14 + q * 20, 14 + q * 20, '#8d8fa0'); } c.globalAlpha = 1; } },
  { name: 'المومياء الزعلانة', shot: 'block', low: 'jars', high: 'hang1', hp: 5, draw(c, t, hurt) {
    const b = Math.sin(t * 5) * 8; c.lineCap = 'round';
    for (const s of [-1, 1]) { limb(c, [s * 48, -90, s * 56, -10], 54, '#efe3c2'); limb(c, [s * 92, -210, s * 170, -210 + s * b, s * 168, -120 + b * s * 2], 44, '#efe3c2'); el(c, s * 168, -112 + b * s * 2, 27, 27, '#e5d5aa', OL, 6); }
    pth(c, 'M-104-70C-124-160-116-230-86-246L86-246C116-230 124-160 104-70Z', '#f3e8cb', OL, 8); el(c, 0, -270 + b * .4, 98, 92, '#f3e8cb', OL, 8);
    c.strokeStyle = '#c4ae7c'; c.lineWidth = 6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-106, -92 - i * 32); c.quadraticCurveTo(0, -70 - i * 32 + (i % 2) * 24, 106, -98 - i * 32); c.stroke(); } for (const [y, q] of [[-336, 50], [-316, 78], [-226, 82]]) { c.beginPath(); c.moveTo(-q, y); c.quadraticCurveTo(0, y + 14, q, y - 4); c.stroke(); }
    rr(c, -92, -304 + b * .4, 184, 56, 24, '#4a2f2a', OL, 5); eyes(c, 40, -276 + b * .4, 25, t, hurt); mouthTeeth(c, -44, 44, -224, 28, hurt);
    pth(c, 'M-60-352L-36-384L-14-358L0-394L14-358L36-384L60-352Q0-338-60-352Z', '#ffd23f', OL, 6); pth(c, `M96-160C150-150 ${150 + b * 2}-60 ${190 + b * 3}-40`, 0, '#efe3c2', 16); } },
  { name: 'التمساح الجعان', shot: 'barrel', low: 'fish', high: 'hang2', hp: 6, draw(c, t, hurt) {
    const o = Math.abs(Math.sin(t * 5)) * 26, k = '#4db85a', k2 = '#2e8a44';
    pth(c, `M110-60C220-70 ${230 + Math.sin(t * 4) * 20}-150 ${190 + Math.sin(t * 4) * 30}-210C190-140 150-120 90-130Z`, k2, OL, 7);
    for (const s of [-1, 1]) { limb(c, [s * 70, -60, s * 92, -10], 56, k2); limb(c, [s * 96, -170, s * 160, -150 + Math.sin(t * 7) * 14 * s], 40, k); }
    pth(c, 'M-116-30C-140-180-90-260 0-260C90-260 140-180 116-30Z', k, OL, 8); pth(c, 'M-70-34C-84-140-50-190 0-190C50-190 84-140 70-34Z', '#d9f2a0', OL, 5); c.strokeStyle = '#a9cf6a'; c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-62, -58 - i * 30); c.lineTo(62, -58 - i * 30); c.stroke(); }
    pth(c, `M-88 ${-200 + o}C-60 ${-160 + o} 60 ${-160 + o} 88 ${-200 + o}L80-250L-80-250Z`, '#b3263a', OL, 7); for (let i = 0; i < 6; i++) poly(c, [-70 + i * 25, -194 + o, -58 + i * 25, -220 + o, -46 + i * 25, -194 + o], '#fff', OL, 3);
    pth(c, 'M-104-232C-108-300-76-320-60-318L60-318C76-320 108-300 104-232Q0-206-104-232Z', k, OL, 8); for (let i = 0; i < 7; i++) poly(c, [-88 + i * 26, -226, -76 + i * 26, -200, -64 + i * 26, -226], '#fff', OL, 3); for (const s of [-1, 1]) { el(c, s * 22, -254, 7, 5, OL); el(c, s * 58, -326, 40, 38, k, OL, 7); } eyes(c, 58, -326, 26, t, hurt);
    pth(c, 'M-40-372C-36-400 36-400 40-372L56-366Q0-350-56-366Z', '#e0352f', OL, 6); } },
  { name: 'الروبوت الشرير', shot: 'orb', low: 'neonbar', high: 'hang3', hp: 7, draw(c, t, hurt) {
    const b = Math.sin(t * 4) * 8, k = '#5b5f94'; c.translate(0, b - 14);
    for (const s of [-1, 1]) { pth(c, `M${s * 60 - 22}-40L${s * 60 + 22}-40L${s * 60} ${24 + Math.random() * 14}Z`, '#54f0ff'); rr(c, s * 60 - 30, -76, 60, 42, 10, '#3a3d63', OL, 6); limb(c, [s * 110, -190, s * 176, -190 + b * s, s * 172, -110 + b * s * 2], 30, '#8b90c4'); pth(c, `M${s * 172 - 28} ${-100 + b * s * 2}A28 28 0 1 1 ${s * 172 + 28} ${-100 + b * s * 2}L${s * 172 + 12} ${-82 + b * s * 2}L${s * 172} ${-102 + b * s * 2}L${s * 172 - 12} ${-82 + b * s * 2}Z`, '#ff4fa3', OL, 6); }
    rr(c, -110, -224, 220, 160, 34, lg(c, -110, 0, 110, 0, '#8b90c4', k), OL, 8); el(c, 0, -144, 42, 42, '#171438', '#54f0ff', 7); el(c, 0, -144, 20 + b * .8, 20 + b * .8, '#ff4fa3'); for (const x of [-82, 82]) for (let i = 0; i < 3; i++) el(c, x, -186 + i * 34, 8, 8, (i + (t * 5 | 0)) % 3 ? '#3a3d63' : '#ffe45c', OL, 3);
    rr(c, -92, -352, 184, 128, 30, lg(c, -92, 0, 92, 0, '#a7acdc', k), OL, 8); rr(c, -74, -330, 148, 62, 20, '#171438', OL, 5); eyes(c, 36, -300, 22, t, hurt, '#ffe45c'); mouthTeeth(c, -50, 50, -252, 20, hurt); for (const s of [-1, 1]) { limb(c, [s * 50, -350, s * 66, -378], 8, '#8b90c4'); el(c, s * 68, -382, 11, 11, (t * 4 | 0) % 2 ? '#ff4fa3' : '#54f0ff', OL, 5); } } }
];
function eyes(c, dx, y, r, t, hurt, k) {
  for (const s of [-1, 1]) {
    if (hurt) { c.strokeStyle = k || OL; c.lineWidth = 9; c.beginPath(); c.moveTo(s * dx - r * .6, y - r * .6); c.lineTo(s * dx + r * .6, y + r * .6); c.moveTo(s * dx + r * .6, y - r * .6); c.lineTo(s * dx - r * .6, y + r * .6); c.stroke(); continue; }
    el(c, s * dx, y, r, r, k || '#fff', OL, 5); el(c, s * dx + Math.sin(t * 2) * r * .3, y + r * .2, r * .4, r * .4, '#b3263a'); el(c, s * dx + Math.sin(t * 2) * r * .3, y + r * .2, r * .2, r * .2, OL);
    c.strokeStyle = OL; c.lineWidth = 11; c.beginPath(); c.moveTo(s * (dx - r * 1.05), y - r * .5); c.lineTo(s * (dx + r * 1.1), y - r * 1.35); c.stroke();
  }
}
function mouthTeeth(c, x0, x1, y, h, hurt) {
  const m = (x0 + x1) / 2; if (hurt) { el(c, m, y + h / 2, h * .7, h * .6, '#6b1620', OL, 6); return; }
  pth(c, `M${x0} ${y}Q${m} ${y + 12} ${x1} ${y}Q${x1 - 4} ${y + h} ${m} ${y + h}Q${x0 + 4} ${y + h} ${x0} ${y}Z`, '#6b1620', OL, 6);
  const n = 5, w = (x1 - x0 - 16) / n; for (let i = 0; i < n; i++) poly(c, [x0 + 8 + i * w, y + 5, x0 + 8 + (i + 1) * w, y + 5, x0 + 8 + (i + .5) * w, y + h * .55], '#fff', OL, 2.5);
}

// ===== World backdrops (painted once per size) =====
const WORLDS = [
  { name: 'شوارع القاهرة', sky: ['#2f9df0', '#9fdcff', '#fff1cf'], ground: '#cdb48c', walk: ['#e6d3b0', '#dcc7a0'], road: ['#62687a', '#5a6072'], curb: ['#ffffff', '#2b2f3a'], line: '#ffe9a0', wall: [['#f2c98f', '#c99a5e'], ['#e8a07a', '#b96f4c'], ['#f5e2b8', '#c9ae7a'], ['#a9c9b8', '#7a9c8a'], ['#dfa9a0', '#ad766c']], win: ['#3d6f8f', '#2f8f78', '#7a4a34'], fog: '#fff1cf', low: ['crate', 'barrier'], high: 'hang0', full: ['microbus', 'taxi', 'tuktuk'], move: ['microbus', 'taxi', 'tuktuk'] },
  { name: 'الأهرامات والصحرا', sky: ['#1f8fe0', '#8fd6f7', '#ffe9b8'], ground: '#ecc27e', walk: ['#f0cb8a', '#e8bd76'], road: ['#d8a765', '#cf9c59'], curb: ['#f7e2b4', '#b98848'], line: '#f7e2b4', fog: '#ffe9b8', low: ['rocks', 'jars'], high: 'hang1', full: ['camel', 'block'], move: ['camel'] },
  { name: 'كورنيش النيل وقت الغروب', sky: ['#5b3a9e', '#ff6f7d', '#ffc56b'], ground: '#a35a62', walk: ['#d98f7c', '#cc806f'], road: ['#6a4a72', '#61426a'], curb: ['#ffe3bd', '#8a4a5e'], line: '#ffd98a', wall: [['#d9806a', '#8a4a5e'], ['#e8a27a', '#9c5a62'], ['#b8688a', '#73406a'], ['#f0b98a', '#a8686a']], win: ['#ffd98a', '#6a3a6a', '#ffc56b'], fog: '#ffb070', low: ['fish', 'barrier'], high: 'hang2', full: ['icecart', 'barrel', 'taxi'], move: ['taxi'] },
  { name: 'القاهرة بالليل', sky: ['#0c0b36', '#2a1f78', '#8a3fb0'], ground: '#1d1a45', walk: ['#3a3570', '#332e66'], road: ['#25234c', '#201e44'], curb: ['#54f0ff', '#2f2b66'], line: '#ffe45c', wall: [['#352f78', '#1d1a4a'], ['#432a7a', '#241748'], ['#28407f', '#16234c'], ['#53266e', '#2c143f']], win: ['#ffe07a', '#1b1840', '#ff9ad0', '#7fe9ff', '#1b1840'], fog: '#6a35a0', low: ['neonbar', 'cones'], high: 'hang3', full: ['nightcar', 'nightbus', 'tuktuk'], move: ['nightcar', 'nightbus'] }
];
function skyline(c, w, y, col, seed, hmax, lit) {
  let x = -10, i = seed; while (x < w) { const bw = 26 + (i * 37 % 34), bh = 20 + (i * 53 % hmax); c.fillStyle = col; c.fillRect(x, y - bh, bw + 1, bh + 80); if (i % 3 === 0) c.fillRect(x + bw / 2 - 1.5, y - bh - 14, 3, 14); if (lit) for (let a = 0; a < 3; a++) for (let b = 0; b < bh / 14 - 1; b++) if ((a * 7 + b * 5 + i) % 3) { c.fillStyle = lit[(a + b + i) % lit.length]; c.fillRect(x + 5 + a * 9, y - bh + 6 + b * 14, 4, 6); } x += bw; i++; }
}
function tower(c, x, y, h, col, col2) { pth(c, `M${x - 9} ${y}L${x - 5} ${y - h * .8}L${x + 5} ${y - h * .8}L${x + 9} ${y}Z`, col); pth(c, `M${x - 6} ${y - h * .8}L${x - 14} ${y - h * .9}L${x + 14} ${y - h * .9}L${x + 6} ${y - h * .8}Z`, col2); c.fillStyle = col2; c.fillRect(x - 8, y - h * .94, 16, h * .05); c.fillRect(x - 1.5, y - h * 1.12, 3, h * .2); }
function mina(c, x, y, h, col) { c.fillStyle = col; c.fillRect(x - 6, y - h * .7, 12, h * .7); c.fillRect(x - 9, y - h * .7, 18, 5); c.fillRect(x - 9, y - h * .45, 18, 4); c.fillRect(x - 4, y - h * .88, 8, h * .2); pth(c, `M${x - 6} ${y - h * .86}Q${x - 5} ${y - h * .94} ${x} ${y - h}Q${x + 5} ${y - h * .94} ${x + 6} ${y - h * .86}Z`, col); }
function dome(c, x, y, r, col) { pth(c, `M${x - r} ${y}C${x - r * 1.1} ${y - r * .8} ${x - r * .3} ${y - r} ${x} ${y - r * 1.35}C${x + r * .3} ${y - r} ${x + r * 1.1} ${y - r * .8} ${x + r} ${y}Z`, col); }
function cloud(c, x, y, s, col) { c.fillStyle = col; for (const [a, b, r] of [[-34, 4, 18], [-10, -8, 26], [20, -2, 22], [42, 6, 14]]) { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, TAU); c.fill(); } c.beginPath(); c.roundRect(x - 52 * s, y + 4 * s, 108 * s, 18 * s, 9 * s); c.fill(); }
function pyramid(c, x, y, w, h, a, b) { poly(c, [x - w / 2, y, x + w * .1, y - h, x + w * .16, y], a); poly(c, [x + w * .1, y - h, x + w / 2, y, x + w * .16, y], b); c.strokeStyle = 'rgba(120,70,20,.18)'; c.lineWidth = 1.5; for (let i = 1; i < 11; i++) { const q = i / 11; c.beginPath(); c.moveTo(x - w / 2 + (w * .6) * q, y - h * q); c.lineTo(x + w * .16 - w * .06 * q, y - h * q); c.lineTo(x + w / 2 - w * .4 * q, y - h * q); c.stroke(); } }
// w,hor: size; paints the sky down to the horizon and a little below
function backdrop(c, i, w, hor) {
  const W0 = WORLDS[i]; c.fillStyle = lg(c, 0, 0, 0, hor, ...W0.sky); c.fillRect(0, 0, w, hor + 80); const m = w / 2;
  if (i === 0) { const g = c.createRadialGradient(m + 170, 90, 10, m + 170, 90, 150); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(.25, 'rgba(255,240,160,.7)'); g.addColorStop(1, 'rgba(255,240,160,0)'); c.fillStyle = g; c.fillRect(0, 0, w, hor); cloud(c, m - 170, hor * .36, 1, '#fff'); cloud(c, m + 60, hor * .2, .7, '#eef9ff'); cloud(c, m + 230, hor * .5, .8, '#fff'); skyline(c, w, hor, '#b9d3df', 3, 70); tower(c, m + 74, hor, 170, '#a3bfcf', '#8fb0c4'); skyline(c, w, hor + 8, '#d8b48c', 11, 40); mina(c, m - 70, hor, 130, '#c99a6e'); mina(c, m - 128, hor, 104, '#c99a6e'); dome(c, m - 100, hor - 20, 26, '#7fae9f'); c.fillStyle = '#c99a6e'; c.fillRect(m - 130, hor - 22, 62, 30); }
  if (i === 1) { el(c, m - 160, 96, 38, 38, '#fff6c0'); c.globalAlpha = .3; el(c, m - 160, 96, 62, 62, '#fff6c0'); c.globalAlpha = 1; cloud(c, m + 180, hor * .3, .8, '#ffffff'); cloud(c, m - 40, hor * .16, .5, '#eef9ff'); pyramid(c, m + 200, hor + 6, 210, 130, '#f0cd92', '#cf9f60'); pyramid(c, m - 150, hor + 8, 320, 206, '#f7d597', '#d6a35c'); pyramid(c, m + 78, hor + 10, 190, 116, '#fadda4', '#d9a964'); pth(c, `M0 ${hor - 6}Q${w * .2} ${hor - 26} ${w * .42} ${hor + 2}T${w} ${hor - 10}V${hor + 80}H0Z`, '#e8bd76'); }
  if (i === 2) { const g = c.createRadialGradient(m + 60, hor - 34, 20, m + 60, hor - 34, 260); g.addColorStop(0, 'rgba(255,240,170,.95)'); g.addColorStop(1, 'rgba(255,160,90,0)'); c.fillStyle = g; c.fillRect(0, 0, w, hor + 20); el(c, m + 60, hor - 34, 54, 54, '#fff0b0'); cloud(c, m - 150, hor * .3, .9, '#ff9a8c'); cloud(c, m + 180, hor * .22, .8, '#d9688c'); cloud(c, m + 30, hor * .48, .5, '#ffb48a'); skyline(c, w, hor + 2, '#b5527a', 5, 58); tower(c, m - 86, hor, 178, '#8e3f74', '#a84c7c'); skyline(c, w, hor + 10, '#7d3a70', 17, 26); c.strokeStyle = '#5e2c5e'; c.lineWidth = 7; c.beginPath(); c.moveTo(m + 10, hor - 6); c.lineTo(w, hor - 14); c.stroke(); c.lineWidth = 4; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(m + 50 + k * 56, hor + 16, 24, Math.PI, 0); c.stroke(); } }
  if (i === 3) { for (let k = 0; k < 90; k++) { c.fillStyle = k % 7 ? '#cfd6ff' : '#ffe9a0'; c.globalAlpha = .4 + (k % 5) * .12; c.beginPath(); c.arc(k * 137.5 % w, k * 71.3 % (hor * .75), k % 7 ? 1.3 : 2.2, 0, TAU); c.fill(); } c.globalAlpha = 1; pth(c, `M${m - 146} 70A40 40 0 1 0 ${m - 101} 122A35 35 0 0 1 ${m - 146} 70Z`, '#fff3c9'); skyline(c, w, hor, '#241d66', 7, 110, ['#5a4aa8', '#7a5cc8']); tower(c, m + 84, hor, 196, '#ff4fa3', '#54f0ff'); skyline(c, w, hor + 10, '#15123f', 23, 60, ['#ffe07a', '#ff9ad0', '#7fe9ff']); mina(c, m - 60, hor + 4, 130, '#3b2f8a'); mina(c, m - 16, hor + 4, 110, '#3b2f8a'); dome(c, m - 38, hor - 16, 20, '#2fb5a5'); }
}
