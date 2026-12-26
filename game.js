// ===== Saved data (stays on this device) =====
const KEY = 'egypt-runner-1';
let save = { name: '', g: '', stars: {}, best: {}, mute: false };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } };
const T = (m, f) => save.g === 'f' ? f : m;
const num = n => Math.round(n).toLocaleString('ar-EG');
const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${num(n)} ${few}` : `${num(n)} ${many}`;
const coinsTxt = n => count(n, 'عملة واحدة', 'عملتين', 'عملات', 'عملة');
const who = () => save.name || T('بطل', 'بطلة');

// ===== Levels =====
const NAMES = ['وسط البلد', 'خان الخليلي', 'شارع المعز', 'العتبة', 'معركة التوك توك', 'طريق الأهرامات', 'أبو الهول', 'وادي الرمال', 'معبد الأسرار', 'معركة المومياء', 'الكورنيش', 'كوبري قصر النيل', 'مرسى المراكب', 'غروب الزمالك', 'معركة التمساح', 'وسط البلد بالليل', 'شارع النيون', 'كوبري أكتوبر', 'سهرة القاهرة', 'معركة الروبوت'];
const LEVELS = NAMES.map((name, i) => ({ n: i + 1, name, w: i / 5 | 0, boss: i % 5 === 4 ? i / 5 | 0 : -1, dist: 400 + i * 45, coins: 40 + i * 6, v: 9.5 + i * .3, gap: 1.38 - i * .026 }));

// ===== Canvas and camera =====
const cv = document.getElementById('cv'), ctx = cv.getContext('2d'), stage = document.getElementById('stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let H = 960, HOR = 320, CAMH = 3, K = 1, bg = {}, camX = 0, bend = 0, dip = 0;
const F = 675, D = 4.5, FAR = 62, NEAR = -3.3, EDGE = 1.56, WALK = 2.75;
function resize() {
  const vw = innerWidth, vh = innerHeight, w = Math.min(vw, vh * 9 / 16), h = Math.min(vh, w * 2.25);
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  H = W * h / w; HOR = H * .34; CAMH = (H * .82 - HOR) / 150; K = w / W * Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * K); cv.height = Math.round(H * K); bg = {};
}
addEventListener('resize', resize); resize();
const sx = (x, z, s) => W / 2 + (x - camX + (z > 0 ? bend * z * z * .0021 : 0)) * s;
const P = (x, y, z) => { const s = F / (z + D); return [sx(x, z, s), HOR + (CAMH - y) * s, s]; };
function quad(a, b, d, e, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(d[0], d[1]); ctx.lineTo(e[0], e[1]); ctx.closePath(); ctx.fill(); }
function getBg(i) { if (!bg[i]) { const c = bg[i] = mk((W + 300) * K, (HOR + 80) * K), x = c.getContext('2d'); x.scale(K, K); backdrop(x, i, W + 300, HOR); } return bg[i]; }
function put(name, x, y, z, k = 1, sX = 1, al = 1) { const s = spr(name), [px, py, q] = P(x, y, z), w = s.w * q * k, h = s.h * q * k; if (px + w / 2 < 0 || px - w / 2 > W) return; ctx.globalAlpha = al; ctx.drawImage(s.c, px - w * sX / 2, py - h, w * sX, h); ctx.globalAlpha = 1; }

// ===== Game state =====
let G = null, mode = 'title', time = 0;
function newGame(n) {
  const L = LEVELS[n - 1];
  G = { L, W: WORLDS[L.w], dist: 0, v: L.v, slow: 1, lane: 0, px: 0, py: 0, vy: 0, slide: 0, wantSlide: false, inv: 0, lives: 3, hits: 0, coins: 0, stars: 0, score: 0, ph: 0, ents: [], side: [], fr: 34, sideF: { '-1': -3, 1: -3, 0: 20 }, gate: 0, pu: { magnet: 0, shield: 0, x2: 0 }, nextPu: 70, starAt: [.25, .55, .85].map(q => q * L.dist), blocked: [-9, -9, -9], boss: null, bossDone: L.boss < 0, end: 0, ended: '', parts: [], pops: [], shake: 0, hurtT: 0, combo: 0, told: false, rows: 0, hint: 0 };
  camX = 0; [...G.W.low, ...G.W.full, G.W.high, 'coin', 'star', 'magnet', 'shield', 'x2', 'slipper', 'slip'].forEach(spr); getBg(L.w); fillSide(); while (G.fr < FAR) row();
  hud(true);
}
const add = (o) => { G.ents.push(o); return o; };

// One row of obstacles, then coins on a lane that is always passable
function row() {
  const { L } = G, d = G.fr, g = Math.max(8.5, G.v * L.gap * rnd(.95, 1.2)), diff = L.n / 20;
  let kinds = [0, 0, 0];
  if (L.n === 1 && G.rows < 3) kinds = [[0, 'full', 0], ['low', 'low', 'low'], ['high', 'high', 'high']][G.rows];
  else {
    const r = Math.random(), c = r < .5 - diff * .35 ? 1 : r < .85 - diff * .25 ? 2 : 3;
    if (c === 3 && Math.random() < .4) kinds.fill(Math.random() < .55 ? 'low' : 'high');
    else { const ls = [0, 1, 2].sort(() => Math.random() - .5).slice(0, c); for (const l of ls) { const q = Math.random(); kinds[l] = q < .42 + diff * .1 ? 'full' : q < .75 ? 'low' : 'high'; } }
  }
  for (let l = 0; l < 3; l++) if (G.blocked[l] > d) kinds[l] = 0;      // a moving car is still crossing this lane
  if (kinds.every(k => k === 'full')) kinds[Math.random() * 3 | 0] = Math.random() < .5 ? 'low' : 'high';
  G.rows++;
  kinds.forEach((k, l) => {
    if (!k) return;
    let s = k === 'low' ? pick(G.W.low) : k === 'high' ? G.W.high : pick(G.W.full), o = { t: k, s, x: l - 1, d };
    if (k === 'full' && L.n > 1 && G.W.move.includes(s) && Math.random() < .25 + diff * .4) { o.ev = G.v * .28; o.d = d + (d - G.dist) * .28; G.blocked[l] = o.d + 3; }
    add(o);
  });
  const open = [0, 1, 2].filter(l => kinds[l] !== 'full' && (kinds[l] || G.blocked[l] < d)), l = pick(open.length ? open : [1]), k = kinds[l];
  if (Math.random() < .78) for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 1.25; add({ t: 'coin', s: 'coin', x: l - 1, d: d + o, y: k === 'low' ? .45 + 1.15 * Math.max(0, 1 - (o / 3.2) ** 2) : .45 }); }
  const mid = d + g / 2;
  if (G.starAt.length && d >= G.starAt[0] - 6) { G.starAt.shift(); add({ t: 'star', s: 'star', x: pick([-1, 0, 1]), d: mid, y: Math.random() < .5 ? 1.7 : .7 }); }
  else if (d > G.nextPu) { G.nextPu = d + rnd(105, 150); const s = pick(['magnet', 'shield', 'x2']); add({ t: 'pu', s, x: pick([-1, 0, 1]), d: mid, y: .7 }); }
  G.fr = d + g;
}
function fillSide() {
  const w = G.L.w, S = G.sideF, to = G.dist + FAR + 6;
  for (const s of [-1, 1]) while (S[s] < to) {
    const d = S[s], q = o => G.side.push(Object.assign({ side: s, d }, o));
    if (w === 0 || w === 3 || (w === 2 && s < 0)) {
      const len = rnd(5.5, 8), k = pick(G.W.wall); q({ b: 1, len, h: w === 2 ? rnd(2.6, 5) : rnd(3.6, 7.2), k, aw: pick([['#e0352f', '#fff'], ['#1fae6a', '#fff'], ['#2f7de0', '#ffd23f'], ['#f08a12', '#fff']]), n: Math.random() * 99 | 0 });
      const sn = w === 0 ? pick(['sKoshary', 'sAhwa', 'sJuice', 'sFool', 'sBooks', 'tree', 'tree', 'lamp', 'kiosk']) : w === 3 ? pick(['nCinema', 'nCafe', 'nSahra', 'nKoshary', 'lamp', 'lamp', 'palm']) : pick(['palm', 'palm', 'lamp', 'tree']);
      q({ s: sn, x: s * 2.2, d: d + len * .5, k: sn === 'palm' || sn === 'tree' ? .85 : .9 });
      if (w === 0 && Math.random() < .16) q({ s: 'minaret', x: s * 4.7, d: d + len + .1, k: 1.5 });
      S[s] += len;
    } else if (w === 1) {
      const n = pick(['palm', 'palm', 'rocks', 'cactus', 'column', 'column', 'tent', 'sphinx', 'camel']), big = n === 'sphinx' || n === 'tent';
      q({ s: n, x: s * (big ? rnd(5.6, 7) : rnd(2.4, 5)), k: n === 'sphinx' ? 1.25 : 1 }); if (Math.random() < .5) q({ s: 'palm', x: s * rnd(6, 11), d: d + 1.5, k: 1.1 }); S[s] += rnd(3.5, 6);
    } else { q({ s: 'lamp', x: s * 2.3 }); if (Math.random() < .5) q({ s: Math.random() < .75 ? 'felucca' : 'cruise', x: s * rnd(6.5, 13), d: d + 3, k: 1, y: -.4, sail: 1 }); S[s] += 8; }
  }
  if (w !== 1) while (S[0] < to) { G.side.push({ line: 1, d: S[0] }); S[0] += w === 3 ? 14 : 24; }
}

// ===== Controls =====
function act(a) {
  if (mode !== 'play' || G.ended) return;
  if (a === 'left' || a === 'right') { const n = clamp(G.lane + (a === 'left' ? -1 : 1), -1, 1); if (n !== G.lane) { G.lane = n; sfx('move'); } }
  if (a === 'up' && G.py <= .12) { G.vy = JUMP; G.py = Math.max(G.py, .001); G.slide = 0; sfx('jump'); puff(5); }
  if (a === 'down') { if (G.py > 0) { G.vy = -13; G.wantSlide = true; } else { G.slide = .62; sfx('slide'); puff(6); } }
}
const GRAV = 26, JUMP = 8.2;
addEventListener('keydown', e => {
  const k = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down' }[e.code];
  if (mode === 'play') { if (k) { e.preventDefault(); if (!e.repeat) act(k); } if (e.code === 'Escape' || e.code === 'KeyP') pause(); }
  else if (mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) resume();
});
let tp = null;
cv.addEventListener('pointerdown', e => { tp = { x: e.clientX, y: e.clientY, id: e.pointerId }; audio(); });
addEventListener('pointermove', e => {
  if (!tp || e.pointerId !== tp.id) return; const dx = e.clientX - tp.x, dy = e.clientY - tp.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return; tp = null;
  act(Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'up' : 'down');
});
addEventListener('pointerup', () => tp = null); addEventListener('pointercancel', () => tp = null);
addEventListener('touchmove', e => { if (mode === 'play') e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });

// ===== Update =====
function puff(n) { const p = P(G.px, 0, 0); for (let i = 0; i < n; i++) G.parts.push({ x: p[0] + rnd(-24, 24), y: p[1] + rnd(-4, 6), vx: rnd(-70, 70), vy: rnd(-70, -10), r: rnd(6, 13), life: .45, l: .45, c: G.L.w === 1 ? '#f3d59c' : '#dfe3ee', soft: 1 }); }
function burst(x, y, n, cols, sp = 260) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), q = rnd(.3, 1) * sp; G.parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 80, g: 500, r: rnd(3, 7), life: rnd(.4, .8), l: .8, c: pick(cols) }); } }
function pop(s, x, y, c, size = 34) { G.pops.push({ s, x, y, c, size, t: 0 }); }
const NICE = [['عاش!', 'عاش!'], ['يا جامد!', 'يا جامدة!'], ['الله عليك!', 'الله عليكي!'], ['زي الفل!', 'زي الفل!']];

function hit() {
  if (G.inv > 0) return;
  const p = P(G.px, .8, 0);
  if (G.pu.shield > 0) { G.pu.shield = 0; G.inv = 1.2; sfx('shield'); burst(p[0], p[1], 26, ['#8fe0ff', '#fff', '#54b8ff'], 380); pop('الدرع حماك!', p[0], p[1] - 120, '#bfeaff'); if (save.g === 'f') G.pops.at(-1).s = 'الدرع حماكي!'; return; }
  G.lives--; G.hits++; G.inv = 2; G.slow = .45; G.hurtT = .9; G.shake = calm ? 0 : .4; sfx('hit'); burst(p[0], p[1], 18, ['#ffe45c', '#ff5a4e', '#fff'], 340); try { navigator.vibrate && navigator.vibrate(90); } catch (e) { }
  if (G.lives <= 0) { G.ended = 'over'; G.end = 0; sfx('over'); }
}
function take(o) {
  o.dead = 1; const p = P(o.x, o.y, clamp(o.d - G.dist, -1, 2));
  if (o.t === 'coin') { const k = G.pu.x2 > 0 ? 2 : 1; G.coins += k; G.score += 10 * k; G.combo++; sfx('coin'); burst(p[0], p[1], 4, ['#ffe27a', '#fff'], 150); if (G.combo % 40 === 0) { const q = pick(NICE); pop(T(...q), W / 2, H * .42, '#ffe45c', 58); } }
  if (o.t === 'star') { G.stars++; G.score += 200; sfx('star'); burst(p[0], p[1], 22, ['#ffe45c', '#fff', '#ff9d0a']); pop('نجمة!', p[0], p[1] - 70, '#ffe45c', 46); }
  if (o.t === 'pu') { G.pu[o.s] = PUT[o.s]; sfx('power'); burst(p[0], p[1], 20, ['#fff', '#8fe0ff', '#ff9ec0']); pop({ magnet: 'مغناطيس!', shield: 'درع حماية!', x2: 'عملات دوبل!' }[o.s], p[0], p[1] - 70, '#fff', 42); }
  if (o.t === 'slipper') { G.boss.throws.push({ t: 0, x: G.px }); sfx('throw'); }
}
const PUT = { magnet: 8, shield: 14, x2: 10 };

function update(dt) {
  time += dt; const { L } = G;
  if (G.ended) {
    G.end += dt; G.slow = Math.max(0, G.slow - dt * (G.ended === 'win' ? .8 : 3)); G.dist += G.v * G.slow * dt; G.py = Math.max(0, G.py + (G.vy -= GRAV * dt) * dt); G.px += (G.lane - G.px) * Math.min(1, dt * 8); camX += (G.px * .42 - camX) * Math.min(1, dt * 7);
    if (G.ended === 'win' && Math.random() < .5) G.parts.push({ x: rnd(0, W), y: -10, vx: rnd(-40, 40), vy: rnd(120, 260), r: rnd(5, 9), life: 3, l: 3, c: pick(['#ffe45c', '#ff5a7a', '#54f0ff', '#7dff9a', '#fff']), spin: 1 });
    fx(dt); if (G.end > (G.ended === 'win' ? 2.4 : 1.5)) finish(); return;
  }
  G.slow = Math.min(1, G.slow + dt * .7); G.v = L.v * (1 + .28 * Math.min(1, G.dist / L.dist)); const v = G.v * G.slow;
  G.dist += v * dt; G.score += v * dt; G.ph += dt * (9 + v * .45); G.inv = Math.max(0, G.inv - dt); G.hurtT = Math.max(0, G.hurtT - dt);
  for (const k in G.pu) G.pu[k] = Math.max(0, G.pu[k] - dt);
  const dx = G.lane - G.px; G.px += Math.sign(dx) * Math.min(Math.abs(dx), dt * (7.5 + L.n * .1)); camX += (G.px * .42 - camX) * Math.min(1, dt * 9);
  if (G.py > 0 || G.vy > 0) { G.vy -= GRAV * dt; G.py += G.vy * dt; if (G.py <= 0) { G.py = 0; G.vy = 0; puff(4); if (G.wantSlide) { G.slide = .62; G.wantSlide = false; sfx('slide'); } } }
  G.slide = Math.max(0, G.slide - dt);
  bend = Math.sin(G.dist / 70) * .9;

  // where the finish line goes: at the goal distance once there are enough coins
  if (!G.gate && G.bossDone && G.coins >= L.coins) { if (L.boss >= 0) G.gate = Math.max(G.dist + 30, G.fr); else if (G.fr >= L.dist) G.gate = Math.max(L.dist, G.fr); }
  const bossTime = L.boss >= 0 && !G.bossDone;
  while (!G.gate && G.fr < G.dist + FAR) { if (bossTime && G.fr > L.dist - 8) break; if (!bossTime && L.boss < 0 && G.fr >= L.dist && G.coins >= L.coins) break; row(); }
  if (bossTime && !G.boss && G.dist > L.dist - 14) startBoss();
  if (G.boss) updateBoss(dt, v);
  if (!G.told && G.bossDone && G.dist > L.dist && G.coins < L.coins) { G.told = true; toast(`${T('كمّل', 'كمّلي')} جري، ناقصك ${coinsTxt(L.coins - G.coins)}`); }
  if (G.gate && G.dist >= G.gate) { G.ended = 'win'; G.end = 0; G.slow = 1; sfx('win'); G.lane = 0; G.slide = 0; }
  fillSide(); G.side = G.side.filter(o => o.d + (o.len || 0) > G.dist + NEAR - 1);

  const body = G.slide > 0 ? .55 : 1.35;
  for (const o of G.ents) {
    if (o.ev) o.d -= o.ev * dt; if (o.rel) o.d += (v - o.rel) * dt;
    const z = o.d - G.dist; if (z < NEAR + .6) { o.dead = 1; continue; }
    if (o.t === 'low' || o.t === 'high' || o.t === 'full') {
      if (Math.abs(z) < .42 + v * dt * .5 && Math.abs(o.x - G.px) < .58 && !o.hit) {
        const bad = o.t === 'full' || (o.t === 'low' ? G.py < .42 : G.py + body > .85);
        if (bad && G.inv <= 0) { o.hit = 1; hit(); if (G.ended) return; }
      }
    } else {
      if (o.t === 'coin' && G.pu.magnet > 0 && z < 9 && z > -1) o.pull = 1;
      if (o.pull) { const q = Math.min(1, dt * 11); o.x += (G.px - o.x) * q; o.y += (G.py + .6 - o.y) * q; o.d += (G.dist + .2 - o.d) * q + v * dt * .6; }
      if (Math.abs(o.d - G.dist) < .7 && Math.abs(o.x - G.px) < .6 && Math.abs(o.y - (G.py + (G.slide > 0 ? .35 : .65))) < .88) take(o);
    }
  }
  G.ents = G.ents.filter(o => !o.dead); fx(dt); hints(); hud();
}
function fx(dt) {
  G.shake = Math.max(0, G.shake - dt);
  for (const p of G.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; } G.parts = G.parts.filter(p => p.life > 0);
  for (const p of G.pops) p.t += dt; G.pops = G.pops.filter(p => p.t < 1.1);
}
function hints() {
  if (G.L.n !== 1 || G.hint > 3) return; const rows = [34, 0, 0]; const key = matchMedia('(pointer: fine)').matches;
  const first = t => { const o = G.ents.find(o => o.t === t && o.d > G.dist); return o && o.d - G.dist < 15 + G.v * .4; };
  const say = [() => first('full') && G.dist < 40 && (key ? T('دوس', 'دوسي') + ' سهم يمين أو شمال' : T('اسحب', 'اسحبي') + ' يمين أو شمال'), () => first('low') && (key ? T('دوس', 'دوسي') + ' سهم فوق عشان تنط' : T('اسحب', 'اسحبي') + ' لفوق عشان تنط'), () => first('high') && (key ? T('دوس', 'دوسي') + ' سهم تحت عشان تعدّي' : T('اسحب', 'اسحبي') + ' لتحت عشان تعدّي')];
  if (G.hint < 3) { let s = say[G.hint](); if (s) { if (save.g === 'f') s = s.replace('عشان تنط', 'عشان تنطي'); toast(s, 2300); G.hint++; } }
}

// ===== Boss fights =====
function startBoss() {
  const b = BOSS[G.L.boss]; G.boss = { def: b, hp: b.hp, z: 26, in: 0, next: 1.6, slip: 2.4, warn: null, throws: [], hurt: 0, die: 0, x: 0 };
  G.ents = G.ents.filter(o => o.d - G.dist < 12); toast(`${b.name} ظهر! ${T('لمّ', 'لمّي')} الشباشب عشان ${T('تضربه', 'تضربيه')}`.replace('المومياء الزعلانة ظهر', 'المومياء الزعلانة ظهرت').replace(/تضرب(ي?)ه$/, (m, i) => G.L.boss === 1 ? `تضرب${i}ها` : m), 3600); sfx('boss');
  G.fr = 1e9;
}
const BZ = 7;
function updateBoss(dt, v) {
  const b = G.boss; b.in += dt; b.hurt = Math.max(0, b.hurt - dt);
  if (b.die) { b.die += dt; b.z += dt * 4; if (Math.random() < .4) { const p = P(rnd(-1.4, 1.4), rnd(.5, 3), b.z); burst(p[0], p[1], 8, ['#ffe45c', '#ff8a3c', '#fff']); } if (b.die > 1.5) { G.boss = null; G.bossDone = true; G.fr = G.dist + 42; } return; }
  b.z += (BZ - b.z) * Math.min(1, dt * 2.2);
  for (const t of b.throws) { t.t += dt * 2.3; if (t.t >= 1) { t.dead = 1; b.hp--; b.hurt = .6; G.score += 150; G.shake = calm ? 0 : .2; sfx('bonk'); const p = P(b.x, 2.4, b.z); burst(p[0], p[1], 22, ['#ffe45c', '#fff', '#35b0ff'], 330); pop(pick(['طاخ!', 'بوم!', 'في الجون!']), p[0], p[1], '#ffe45c', 56); if (b.hp <= 0) { b.die = .01; b.warn = null; sfx('win'); pop(T('كسبته!', 'كسبتيه!').replace('ه!', G.L.boss === 1 ? 'ها!' : 'ه!'), W / 2, H * .4, '#fff', 64); G.ents = G.ents.filter(o => !o.rel || o.t === 'coin'); for (let i = 0; i < 24; i++) add({ t: 'coin', s: 'coin', x: (i / 8 | 0) - 1, d: G.dist + 14 + (i % 8) * 1.4, y: .45 }); } } }
  b.throws = b.throws.filter(t => !t.dead); if (b.die || b.z > BZ + 1.5) return;
  const rage = 1 + (1 - b.hp / b.def.hp) * .35, rel = 8.5 + G.L.n * .12;
  if (b.warn) {
    b.warn.t -= dt;
    if (b.warn.t <= 0) { b.warn.k.forEach((k, l) => { if (k) add({ t: k, s: k === 'full' ? b.def.shot : b.def[k], x: l - 1, d: G.dist + b.z - .3, rel, spin: k === 'full' }); else for (let i = 0; i < 3; i++) add({ t: 'coin', s: 'coin', x: l - 1, d: G.dist + b.z + i * 1.1, y: .45, rel }); }); sfx('move'); b.warn = null; b.next = (1.55 - G.L.n * .02) / rage; }
  } else if ((b.next -= dt) <= 0) {
    const r = Math.random(); let k = [0, 0, 0];
    if (r < .25) k.fill('low'); else if (r < .45) k.fill('high'); else { k[clamp(G.lane + 1, 0, 2)] = 'full'; if (Math.random() < .3 + G.L.n * .02) k[pick([0, 1, 2])] = 'full'; }
    b.warn = { k, t: .85 / Math.sqrt(rage) };
  }
  if ((b.slip -= dt) <= 0 && !b.warn && b.next > .5) { b.slip = 2.6; add({ t: 'slipper', s: 'slipper', x: pick([-1, 0, 1].filter(l => l !== G.lane)), d: G.dist + b.z, y: .55, rel: rel * .92 }); }
  b.x = Math.sin(b.in * 1.1) * .35;
}

// ===== Render =====
function drawRoad() {
  const w = G.W, wi = G.L.w; ctx.fillStyle = w.ground; ctx.fillRect(0, HOR, W, H - HOR);
  const st = 3, off = ((G.dist % st) + st) % st, base = Math.floor(G.dist / st);
  if (wi === 2) { const g = lg(ctx, 0, HOR, 0, H, '#ffb070', '#d9688c', '#5b3a8e'); ctx.fillStyle = g; const a = P(WALK, 0, FAR), b = P(WALK, 0, NEAR); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(W, H); ctx.lineTo(W, HOR); ctx.lineTo(a[0], HOR); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,240,180,.55)'; for (let i = 0; i < 26; i++) { const z = 3 + (((i * 7.7 - G.dist * .8) % 56) + 56) % 56, p = P(3.4 + (i * 2.3 % 11), -.3, z), l = (18 + i % 5 * 9) * p[2] / 40; ctx.fillRect(p[0] - l / 2, p[1], l, Math.max(1.2, p[2] * .025)); } }
  for (let i = 21; i >= -1; i--) {
    let z0 = i * st - off, z1 = z0 + st; if (z1 < NEAR) continue; if (z0 < NEAR) z0 = NEAR; const n = (i + base) & 1;
    const e = (x0, x1, f) => quad(P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1), f);
    e(-WALK - (wi === 1 ? 1.2 : 0), -EDGE, w.walk[n]); e(EDGE, WALK + (wi === 1 ? 1.2 : 0), w.walk[n]); e(-EDGE, EDGE, w.road[n]); e(-EDGE - .13, -EDGE, w.curb[n]); e(EDGE, EDGE + .13, w.curb[n]);
    if (n) for (const x of [-.5, .5]) e(x - .025, x + .025, w.line);
  }
  if (wi === 2) for (let i = 30; i >= -1; i--) { const z = i * 2 - (G.dist % 2); if (z < NEAR) continue; const a = P(WALK, .55, z), b = P(WALK, 0, z), c2 = P(WALK, .55, Math.min(z + 2, FAR)); ctx.strokeStyle = '#ffe3bd'; ctx.lineWidth = Math.max(1, a[2] * .05); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.lineTo(c2[0], c2[1]); ctx.stroke(); }
}
function drawBuilding(b, z) {
  const s = b.side, z0 = Math.max(z, NEAR), z1 = z + b.len; if (z1 < NEAR + .1) return; const x = s * WALK, al = clamp((FAR + 5 - z) / 12, 0, 1); ctx.globalAlpha = al;
  const A = P(x, 0, z0), B = P(x, b.h, z0), C = P(x, b.h, z1), E = P(x, 0, z1), xo = s * (WALK + 4), A2 = P(xo, 0, z0), B2 = P(xo, b.h, z0);
  if (Math.min(A[0], C[0], A2[0]) > W || Math.max(A[0], C[0], A2[0]) < 0) { ctx.globalAlpha = 1; return; }
  quad(A, B, B2, A2, b.k[1]); quad(A, B, C, E, b.k[0]); quad(B, C, P(x, b.h + .16, z1), P(x, b.h + .16, z0), b.k[1]);
  const w = G.W.win, cols = 3, cw = b.len / cols, night = G.L.w === 3;
  for (let i = 0; i < cols; i++) {
    const a = z + cw * (i + .22), e = z + cw * (i + .78); if (a < NEAR) continue;
    for (let y = 1.55, r = 0; y < b.h - .7; y += 1.05, r++) {
      const q = (b.n + i * 5 + r * 3) % w.length; quad(P(x, y, a), P(x, y + .62, a), P(x, y + .62, e), P(x, y, e), w[q]);
      if (z < 26 && !night) { const m = (a + e) / 2; quad(P(x, y, m - .05), P(x, y + .62, m - .05), P(x, y + .62, m + .05), P(x, y, m + .05), '#fff'); if ((b.n + i + r) % 3 === 0) quad(P(x - s * .22, y - .12, a - .15), P(x - s * .22, y + .2, a - .15), P(x - s * .22, y + .2, e + .15), P(x - s * .22, y - .12, e + .15), b.k[1]); }
    }
    quad(P(x, 0, a - .1), P(x, .95, a - .1), P(x, .95, e + .1), P(x, 0, e + .1), night ? (i % 2 ? '#ffcf6a' : '#ff8ac2') : '#4a3034');
  }
  if (z > NEAR) for (let i = 0; i < 6; i++) { const a = z + b.len * i / 6, e = a + b.len / 6; quad(P(x, 1.35, a), P(x, 1.35, e), P(x - s * .5, 1.02, e), P(x - s * .5, 1.02, a), b.aw[i % 2]); }
  ctx.globalAlpha = 1;
}
function drawLine(z) { // flags or bulbs strung over the street
  if (z < -2) return; const a = P(-WALK, 4.3, z), b = P(WALK, 4.3, z), n = 11, q = a[2], w = G.L.w; const al = clamp((FAR - z) / 10, 0, 1); ctx.globalAlpha = al;
  const pt = i => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * q * .75]; };
  ctx.strokeStyle = w === 3 ? '#8d8fd0' : '#5a4038'; ctx.lineWidth = Math.max(1, q * .02); ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(...pt(i)); ctx.stroke();
  const ks = ['#ff5a4e', '#ffe45c', '#4be08a', '#54c8ff', '#ff8ac2'];
  for (let i = 1; i < n; i++) { const p = pt(i), k = ks[i % 5]; if (w === 0) poly(ctx, [p[0] - q * .13, p[1], p[0] + q * .13, p[1], p[0], p[1] + q * .32], k); else { const r = q * .5; ctx.globalAlpha = al * .5; ctx.drawImage(glow(k), p[0] - r, p[1] - r + q * .08, r * 2, r * 2); ctx.globalAlpha = al; el(ctx, p[0], p[1] + q * .08, q * .075, q * .1, k); } } ctx.globalAlpha = 1;
}
function shadow(x, z, r, a = .28) { const p = P(x, 0, z); el(ctx, p[0], p[1], p[2] * r, p[2] * r * .26, `rgba(20,10,40,${a})`); }
function drawEnt(o) {
  const z = o.d - G.dist; if (z > FAR + 14) return; const al = clamp((FAR + 6 - z) / 10, 0, 1) * (z < -.3 ? clamp(1 + (z + .3) / 1.6, 0, 1) : 1), relA = o.rel && G.boss ? clamp((G.boss.z + .2 - z) * 4, 0, 1) : 1; if (!al || !relA) return;
  if (o.t === 'coin') { if (z < 25) shadow(o.x, z, .16, .2); put('coin', o.x, o.y - .25 + Math.sin(time * 4 + o.d) * .04, z, 1, Math.abs(Math.cos(time * 4 + o.d * .35)) * .85 + .15, al * relA); }
  else if (o.t === 'star' || o.t === 'pu' || o.t === 'slipper') { shadow(o.x, z, .28, .22); const p = P(o.x, o.y, z), r = p[2] * (.75 + Math.sin(time * 6) * .08); ctx.globalAlpha = .65 * al; ctx.drawImage(glow(o.t === 'star' ? '#fff3a0' : o.t === 'slipper' ? '#8dffb5' : '#bfeaff'), p[0] - r, p[1] - r, r * 2, r * 2); put(o.s, o.x, o.y - .42 + Math.sin(time * 5) * .07, z, 1.05, 1, al * relA); }
  else {
    if (z < 40) shadow(o.x, z, .52, .3);
    if (o.spin) { const s = spr(o.s), p = P(o.x, s.h * .5, z); ctx.save(); ctx.globalAlpha = relA; ctx.translate(p[0], p[1]); if (o.s !== 'block' && o.s !== 'barrel') ctx.rotate(time * 9); ctx.scale(p[2], p[2]); ctx.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); ctx.restore(); ctx.globalAlpha = 1; }
    else put(o.s, o.x, o.ev ? Math.abs(Math.sin(time * 14 + o.x)) * .03 : 0, z, 1, 1, al * relA);
    if ((o.s === 'nightcar' || o.s === 'nightbus') && z < 45) { const p = P(o.x, .5, z), r = p[2] * .5; ctx.globalAlpha = .6 * al; for (const q of [-1, 1]) ctx.drawImage(glow('#fff3a0'), p[0] + q * p[2] * .32 - r, p[1] - r, r * 2, r * 2); ctx.globalAlpha = 1; }
  }
}
function drawHero() {
  shadow(G.px, 0, .42 - Math.min(.2, G.py * .14), .35); const p = P(G.px, G.py, 0); if (G.inv > 0 && !G.ended && G.hurtT <= 0 && (time * 12 | 0) % 2) return;
  ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(.7, .7); const lean = clamp((G.lane - G.px), -1, 1) * .16; ctx.rotate(lean);
  if (G.ended === 'win') hero(ctx, { view: 'front', pose: 'cheer', ex: 'cheer', t: time });
  else if (G.ended === 'over' || G.hurtT > 0) hero(ctx, { view: 'front', pose: 'scared', ex: 'scared', t: time });
  else if (G.py > 0) { const u = clamp((JUMP - G.vy) / (2 * JUMP), 0, 1), a = u < .2 ? u / .2 * Math.PI : u > .8 ? Math.PI + (u - .8) / .2 * Math.PI : Math.PI, k = Math.cos(a); ctx.scale(Math.max(.2, Math.abs(k)), 1); hero(ctx, { view: k < 0 ? 'front' : 'back', pose: 'jump', ex: 'jump', t: time }); }
  else if (G.slide > 0) hero(ctx, { pose: 'slide', t: time }); else hero(ctx, { view: 'back', pose: 'run', ph: G.ph, t: time });
  ctx.restore();
  if (G.pu.shield > 0) { const y = p[1] - 112, r = 128 + Math.sin(time * 5) * 4, blink = G.pu.shield < 2.5 && (time * 8 | 0) % 2; if (!blink) { const g = ctx.createRadialGradient(p[0], y, r * .5, p[0], y, r); g.addColorStop(0, 'rgba(120,210,255,0)'); g.addColorStop(1, 'rgba(120,210,255,.55)'); el(ctx, p[0], y, r * .82, r, g, 'rgba(230,250,255,.9)', 4); } }
  if (G.pu.magnet > 0) for (let i = 0; i < 3; i++) { const q = (time * 1.4 + i / 3) % 1; ctx.globalAlpha = q; el(ctx, p[0], p[1] - 100, 150 * (1 - q) + 40, 60 * (1 - q) + 16, 0, '#ff6a7d', 4); } ctx.globalAlpha = 1;
}
function drawBoss() {
  const b = G.boss, p = P(b.x, 0, b.z), k = p[2] / 100 * .95;
  if (b.warn) b.warn.k.forEach((q, l) => { if (!q) return; const x = l - 1, a = .35 + Math.abs(Math.sin(time * 14)) * .3, col = q === 'full' ? `rgba(255,50,60,${a})` : q === 'low' ? `rgba(255,214,50,${a})` : `rgba(70,190,255,${a})`; quad(P(x - .46, 0, -1), P(x + .46, 0, -1), P(x + .46, 0, b.z), P(x - .46, 0, b.z), col);
    for (const z of [1.2, 3.4]) { const c = P(x, 0, z), r = c[2] * .2, h = r * .7; ctx.strokeStyle = '#fff'; ctx.lineWidth = r * .32; ctx.lineCap = 'round'; ctx.beginPath(); if (q === 'full') { ctx.moveTo(c[0] - r, c[1] - h); ctx.lineTo(c[0] + r, c[1] + h); ctx.moveTo(c[0] + r, c[1] - h); ctx.lineTo(c[0] - r, c[1] + h); } else { const s = q === 'low' ? 1 : -1; ctx.moveTo(c[0] - r, c[1] + h * .5 * s); ctx.lineTo(c[0], c[1] - h * .6 * s); ctx.lineTo(c[0] + r, c[1] + h * .5 * s); } ctx.stroke(); } });
  shadow(b.x, b.z, 1.7, .35); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(k, k); if (b.hurt > 0 || b.die) ctx.translate(Math.sin(time * 60) * 9, 0); if (b.die) { ctx.rotate(b.die * .5); ctx.globalAlpha = clamp(1.6 - b.die, 0, 1); } b.def.draw(ctx, time, b.hurt > 0 || !!b.die); ctx.restore(); ctx.globalAlpha = 1;
}
function drawGate(z) {
  if (z > FAR || z < NEAR + .8) return; const a = P(-EDGE - .1, 0, z), b = P(EDGE + .1, 0, z), q = a[2]; for (const p of [a, b]) rr(ctx, p[0] - q * .09, p[1] - q * 2.9, q * .18, q * 2.9, q * .05, '#fff', OL, q * .03);
  const x = a[0] - q * .1, w = b[0] - a[0] + q * .2, y = a[1] - q * 2.95, h = q * .75; rr(ctx, x, y, w, h, q * .08, '#e0352f', OL, q * .04); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#1b1b22' : '#fff'; ctx.fillRect(x + w * i / 16, y + h + q * .12 * j, w / 16, q * .12); } txt(ctx, 'خط النهاية', x + w / 2, y + h * .52, h * .72, '#fff', OL, h * .1);
}
function render() {
  ctx.setTransform(K, 0, 0, K, 0, 0); if (G.shake > 0) ctx.translate(rnd(-9, 9) * G.shake * 2, rnd(-9, 9) * G.shake * 2);
  ctx.drawImage(getBg(G.L.w), -150 - bend * 70 - camX * 12, 0, W + 300, HOR + 80); drawRoad();
  const f = lg(ctx, 0, HOR - 4, 0, HOR + 70, G.W.fog, G.W.fog + '00'); ctx.fillStyle = f; ctx.fillRect(0, HOR - 1, W, 70);
  G.side.sort((a, b) => b.d - a.d); G.ents.sort((a, b) => b.d - a.d);
  for (const o of G.side) if (o.b) drawBuilding(o, o.d - G.dist);
  let i = 0, j = 0, hd = false, bs = !G.boss, gt = !G.gate; const S = G.side, E = G.ents;
  while (i < S.length || j < E.length || !hd || !bs || !gt) {
    const zs = i < S.length ? S[i].d - G.dist : -99, ze = j < E.length ? E[j].d - G.dist : -99, zg = gt ? -99 : G.gate - G.dist, zb = bs ? -99 : G.boss.z, zh = hd ? -99 : 0, m = Math.max(zs, ze, zg, zb, zh);
    if (m === -99) break;
    if (m === zs) { const o = S[i++]; if (o.b) continue; if (o.line) drawLine(zs); else if (zs < FAR + 5 && zs > NEAR + .7) { put(o.s, o.x, (o.y || 0) + (o.sail ? Math.sin(time * 1.5 + o.d) * .06 : 0), zs, o.k, 1, clamp((FAR + 5 - zs) / 10, 0, 1)); if (o.s === 'lamp' && G.L.w > 1) { const p = P(o.x, 2.45, zs), r = p[2] * 1.1; ctx.globalAlpha = .6; ctx.drawImage(glow('#ffdf8a'), p[0] - r, p[1] - r, r * 2, r * 2); ctx.globalAlpha = 1; } } }
    else if (m === ze) drawEnt(E[j++]); else if (m === zg) { gt = true; drawGate(zg); } else if (m === zb) { bs = true; drawBoss(); } else { hd = true; drawHero(); }
  }
  if (G.boss) for (const t of G.boss.throws) { const a = P(t.x, 1.2, 0), b = P(G.boss.x, 2.2, G.boss.z), x = a[0] + (b[0] - a[0]) * t.t, y = a[1] + (b[1] - a[1]) * t.t - Math.sin(t.t * Math.PI) * 60, k = 110 * (1 - t.t * .4), s = spr('slip'); ctx.save(); ctx.translate(x, y); ctx.rotate(t.t * 16); ctx.drawImage(s.c, -k * .31, -k / 2, k * .62, k); ctx.restore(); }
  if (G.v * G.slow > 13 && !calm) { ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 3; for (let k = 0; k < 8; k++) { const a = k * .8 + (time * 3 | 0), r = 300 + (time * 900 + k * 130) % 260; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r * .8, HOR + 90 + Math.sin(a) * r); ctx.lineTo(W / 2 + Math.cos(a) * (r + 46) * .8, HOR + 90 + Math.sin(a) * (r + 46)); ctx.stroke(); } }
  drawFx();
}
function drawFx() {
  for (const p of G.parts) { ctx.globalAlpha = clamp(p.life / p.l, 0, 1) * (p.soft ? .6 : 1); if (p.spin) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 5); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); ctx.restore(); } else el(ctx, p.x, p.y, p.r, p.r, p.c); } ctx.globalAlpha = 1;
  for (const p of G.pops) { const q = Math.min(1, p.t * 7); ctx.globalAlpha = clamp((1.1 - p.t) * 3, 0, 1); txt(ctx, p.s, clamp(p.x, 110, W - 110), p.y - p.t * 60, p.size * (1.35 - .35 * q), p.c, OL, 9); } ctx.globalAlpha = 1;
}
// Start screen: the hero with a game controller among neon shapes
const SHP = Array.from({ length: 26 }, (_, i) => ({ x: (i * 0.618 % 1) * 500 + 20, y: i * 44, r: 12 + i * 7 % 22, k: (i * 3 + (i / 5 | 0)) % 5, c: ['#ffd23f', '#54f0ff', '#b58cff', '#ff5d9a', '#4be08a'][i % 5], v: 6 + i % 5 * 4 }));
function renderTitle() {
  ctx.setTransform(K, 0, 0, K, 0, 0); ctx.fillStyle = lg(ctx, 0, 0, 0, H, '#120a4a', '#2a2bd0', '#1a0f5e'); ctx.fillRect(0, 0, W, H);
  const cy = H * .56, g = ctx.createRadialGradient(W / 2, cy, 20, W / 2, cy, 360); g.addColorStop(0, 'rgba(84,200,255,.75)'); g.addColorStop(1, 'rgba(84,120,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.lineCap = 'round'; for (const [c, o] of [['#35b0ff', 0], ['#b04cff', 70]]) { ctx.beginPath(); ctx.moveTo(-10, H * .3 + o); ctx.bezierCurveTo(W * .4, H * .26 + o + Math.sin(time) * 24, W * .5, H * .62 + o, W + 10, H * .5 + o + Math.cos(time) * 24); ctx.globalAlpha = .3; ctx.strokeStyle = c; ctx.lineWidth = 16; ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 5; ctx.stroke(); }
  for (const s of SHP) { const y = (((s.y - time * 14) % 1144) + 1144) % 1144 - 40; if (y > H * .1 && y < H * .37 && s.x > 90 && s.x < 450) continue; ctx.save(); ctx.translate(s.x, y); ctx.rotate(Math.sin(time * .7 + s.x) * .5);
    if (s.k === 0) { starPath(ctx, 0, 0, s.r, s.r * .48, 5, 0); paint(ctx, s.c, '#a85a05', 3); } else if (s.k === 1) { const c = spr('coin'); ctx.drawImage(c.c, -s.r, -s.r, s.r * 2, s.r * 2); } else if (s.k === 2) poly(ctx, [2, -s.r, -s.r * .6, s.r * .15, -2, s.r * .15, -4, s.r, s.r * .6, -s.r * .2, 4, -s.r * .2], s.c, '#5b2fb0', 3); else if (s.k === 3) { const c = spr('heart'); ctx.drawImage(c.c, -s.r, -s.r, s.r * 2, s.r * 2); } else { starPath(ctx, 0, 0, s.r * .7, s.r * .2, 4, 0); paint(ctx, '#fff'); } ctx.restore(); }
  skyline(ctx, W, H * .785, '#1b1060', 7, 60, ['#ffe07a', '#ff9ad0', '#7fe9ff']); pyramid(ctx, 90, H * .795, 230, 140, '#ffc46b', '#c9743d'); pyramid(ctx, 452, H * .795, 210, 118, '#ffb45c', '#b9632f'); ctx.fillStyle = lg(ctx, 0, H * .785, 0, H, '#3b1f8a', '#120a4a'); ctx.fillRect(0, H * .785, W, H * .22); el(ctx, W / 2, H * .79, 130, 20, 'rgba(10,5,40,.5)');
  ctx.save(); ctx.translate(W / 2, H * .79); const k = Math.min(1.5, H * .4 / 325); ctx.scale(k, k); hero(ctx, { view: 'front', pose: 'pad', ex: (time % 6) > 4.6 ? 'cheer' : 'run', t: time }); ctx.restore();
}

// ===== Sound: small synth plus an original tune on a maqsoum beat =====
let AC = null, master = null, beat = 0, nextT = 0, noise = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = save.mute ? 0 : .5; master.connect(AC.destination); noise = AC.createBuffer(1, AC.sampleRate * .3, AC.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { return; } }
  if (AC.state === 'suspended') AC.resume().catch(() => { });
}
function tone(f, t, d, type = 'square', g = .12, f2) { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a).connect(master); o.start(t); o.stop(t + d + .02); }
function hiss(t, d, g, fr) { const s = AC.createBufferSource(), a = AC.createGain(), f = AC.createBiquadFilter(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = fr; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(a).connect(master); s.start(t); s.stop(t + d); }
function sfx(n) {
  if (!AC || save.mute || AC.state !== 'running') return; const t = AC.currentTime;
  ({ coin: () => { tone(988, t, .07, 'square', .07); tone(1319, t + .06, .13, 'square', .07); }, star: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, t + i * .07, .2, 'triangle', .2)), power: () => tone(300, t, .35, 'sawtooth', .1, 1200), jump: () => tone(280, t, .2, 'triangle', .25, 640), slide: () => hiss(t, .28, .35, 900), move: () => hiss(t, .09, .2, 1800), hit: () => { tone(220, t, .3, 'sawtooth', .22, 60); hiss(t, .2, .5, 500); }, shield: () => tone(900, t, .3, 'triangle', .25, 200), throw: () => tone(400, t, .3, 'triangle', .2, 900), bonk: () => { tone(160, t, .2, 'square', .25, 70); hiss(t, .12, .5, 1200); }, boss: () => [110, 104, 98, 92].forEach((f, i) => tone(f, t + i * .16, .22, 'sawtooth', .2)), over: () => [392, 370, 349, 294].forEach((f, i) => tone(f, t + i * .2, .28, 'triangle', .25)), win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * .11, .22, 'square', .1)), tap: () => tone(600, t, .06, 'triangle', .2) })[n]();
}
const N = [293.7, 311.1, 370, 392, 440, 466.2, 523.3, 587.3], TUNE = [0, -1, 2, 3, 4, -1, 3, 2, 1, -1, 2, 1, 0, -1, -1, -1, 4, -1, 5, 4, 3, -1, 4, 3, 2, 3, 2, 1, 0, -1, -1, -1, 7, -1, 6, 5, 4, -1, 5, 4, 3, -1, 4, 3, 2, -1, 1, -1, 2, 3, 4, 3, 2, -1, 1, 2, 0, -1, 0, -1, 0, -1, -1, -1], BEAT = 'DT-TD-T-';
function music() {
  if (!AC || save.mute || AC.state !== 'running' || mode === 'pause') { nextT = 0; return; } if (nextT < AC.currentTime) nextT = AC.currentTime + .05;
  while (nextT < AC.currentTime + .15) { const st = 60 / (mode === 'play' ? 118 + (G ? G.L.n : 0) * 1.6 + (G && G.boss ? 18 : 0) : 100) / 2, b = BEAT[beat % 8], n = TUNE[beat % 64]; if (b === 'D') tone(120, nextT, .16, 'sine', .4, 50); if (b === 'T') hiss(nextT, .06, .22, 2600); if (n >= 0) { tone(N[n], nextT, st * 1.5, 'triangle', .1); tone(N[n] * 2, nextT, st * .8, 'square', .012); } if (beat % 8 === 0) tone([73.4, 73.4, 98, 77.8][(beat / 8 | 0) % 4], nextT, st * 3, 'triangle', .2); nextT += st; beat++; }
}
setInterval(music, 50);

// ===== Screens =====
const $ = id => document.getElementById(id);
const img = n => { const s = spr(n); return s.u || (s.u = s.c.toDataURL()); };
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ic = (n, c = '') => `<img class="ic ${c}" src="${img(n)}" alt="">`;
const stars3 = (n, c = '') => `<span class="s3 ${c}" role="img" aria-label="${num(n)} من ٣ نجوم">${[0, 1, 2].map(i => ic(i < n ? 'star' : 'starOff')).join('')}</span>`;
let cur = 1, toastT = 0;
function show(id) { $('toast').className = ''; document.querySelectorAll('.scr').forEach(s => s.hidden = s.id !== id); $('hud').hidden = !['play', 'pause'].includes(mode) && !(G && G.ended && id !== 'map' && id !== 'title' && id !== 'intro'); if (id) { const f = $(id).querySelector('[data-focus]'); if (f) f.focus({ preventScroll: true }); } }
function toast(s, ms = 2600) { const t = $('toast'); t.textContent = s; t.className = 'on' + (G && G.boss && mode === 'play' ? ' lo' : ''); clearTimeout(toastT); toastT = setTimeout(() => t.className = '', ms); }
function goTitle() { mode = 'title'; G = null; show('title'); label(); }
function label() { document.querySelectorAll('.snd').forEach(b => { b.textContent = save.mute ? 'الصوت مقفول' : 'الصوت شغال'; b.setAttribute('aria-pressed', !save.mute); }); $('edit').hidden = !save.g; $('edit').textContent = `${T('غيّر', 'غيّري')} الاسم`; $('hello').textContent = save.g ? `أهلاً يا ${who()}` : '٢٠ مستوى في شوارع مصر'; }
function goProfile() { mode = 'form'; show('prof'); $('pname').value = save.name; document.querySelectorAll('[name=g]').forEach(r => r.checked = r.value === save.g); $('perr').textContent = ''; }
const unlocked = () => { let n = 1; while (n < 20 && save.stars[n]) n++; return n; };
const DECO = [ // name, x, foot y, size on a 600 x 960 map section
  [['minaret', 500, 520, .75], ['tree', 330, 420, .6], ['microbus', 90, 600, .9], ['sKoshary', 90, 790, .8], ['tree', 440, 480, .5], ['kiosk', 150, 940, .85], ['taxi', 520, 890, .9], ['tuktuk', 320, 690, .7]],
  [['sphinx', 480, 500, .62], ['palm', 60, 640, .55], ['camel', 330, 420, .7], ['palm', 550, 560, .5], ['tent', 110, 840, .7], ['column', 390, 900, .6], ['column', 460, 910, .6], ['cactus', 330, 690, .55], ['palm', 40, 960, .6], ['camel', 540, 940, .85]],
  [['palm', 540, 520, .6], ['felucca', 110, 660, .42], ['icecart', 340, 430, .75], ['palm', 60, 880, .65], ['lamp', 390, 690, .6], ['felucca', 440, 920, .4], ['lamp', 170, 930, .6]],
  [['nCinema', 520, 520, .75], ['nightbus', 90, 640, .85], ['lamp', 330, 420, .55], ['nSahra', 80, 840, .75], ['nightcar', 510, 910, .95], ['palm', 340, 700, .45], ['nCafe', 170, 950, .7], ['lamp', 420, 900, .6]]];
const NODE = [[50, 83], [77, 67], [46, 52], [22, 36], [58, 19]];
function goMap() {
  mode = 'map'; G = null; const top = unlocked(), sum = Object.values(save.stars).reduce((a, b) => a + b, 0); $('tot').innerHTML = `${ic('star')} ${num(sum)} من ${num(60)}`;
  $('mapin').innerHTML = [3, 2, 1, 0].map(w => { const W0 = WORLDS[w];
    return `<section class="wd" style="background:${W0.ground}"><canvas class="bk" width="720" height="420" data-w="${w}"></canvas><canvas class="dc" width="600" height="960" data-w="${w}"></canvas><svg viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><path d="M${w ? '58 190' : '50 160'} C50 170 50 145 ${NODE[0][0]} ${NODE[0][1] * 1.6} S${NODE[1][0] + 12} ${NODE[1][1] * 1.6 + 8} ${NODE[1][0]} ${NODE[1][1] * 1.6} S${NODE[2][0] + 8} ${NODE[2][1] * 1.6} ${NODE[2][0]} ${NODE[2][1] * 1.6} S${NODE[3][0] - 14} ${NODE[3][1] * 1.6 + 8} ${NODE[3][0]} ${NODE[3][1] * 1.6} S${NODE[4][0] - 4} ${NODE[4][1] * 1.6 + 6} ${NODE[4][0]} ${NODE[4][1] * 1.6}${w < 3 ? ' S58 6 50 -28' : ''}" /></svg><h3>${W0.name}</h3>${NODE.map(([x, y], i) => { const L = LEVELS[w * 5 + i], n = L.n, op = n <= top; return `<button class="nd ${op ? '' : 'lk'} ${n === top && !save.stars[n] ? 'now' : ''} ${L.boss >= 0 ? 'bs' : ''}" style="left:${x}%;top:${y}%" data-n="${n}" aria-label="المستوى ${num(n)}، ${L.name}${op ? '' : '، مقفول'}"><b>${op ? num(n) : ic('lock')}</b>${save.stars[n] ? stars3(save.stars[n]) : ''}<i>${L.name}</i></button>`; }).join('')}</section>`; }).join('');
  show('map'); document.querySelectorAll('#mapin .bk').forEach(c => { const x = c.getContext('2d'), k = 720 / 640; x.scale(k, k); backdrop(x, +c.dataset.w, 640, 300); x.fillStyle = WORLDS[c.dataset.w].ground; x.fillRect(0, 318, 640, 60); });
  document.querySelectorAll('#mapin .dc').forEach(c => { const x = c.getContext('2d'), w = +c.dataset.w; for (const [n, px, py, k] of DECO[w]) { const s = spr(n), q = k * 100; el(x, px, py, s.w * q * .42, s.w * q * .1, 'rgba(40,20,30,.22)'); x.drawImage(s.c, px - s.w * q / 2, py - s.h * q, s.w * q, s.h * q); } });
  const nd = $('mapin').querySelector(`[data-n="${Math.min(cur > top ? top : Math.max(cur, 1), 20)}"]`), m = $('mapin'); m.scrollTop = nd.closest('section').offsetTop + nd.offsetTop - m.clientHeight * .55;
}
function goIntro(n) {
  cur = n; const L = LEVELS[n - 1]; mode = 'intro'; $('in').innerHTML = `<p class="wn">${WORLDS[L.w].name}</p><h2>المستوى ${num(n)}</h2><p class="ln">${L.name}</p>${L.boss >= 0 ? `<canvas id="bc" width="520" height="430" role="img" aria-label="${BOSS[L.boss].name}"></canvas><p class="bn">${BOSS[L.boss].name}</p>` : ''}
  <div class="goal"><span><b>${num(L.dist)}</b> متر</span><span>${ic('coin')}<b>${num(L.coins)}</b> عملة</span></div>
  <ul><li>${ic('star')}${T('خلّص', 'خلّصي')} المستوى</li><li>${ic('star')}${T('ماتخبطش', 'ماتخبطيش')} أكتر من مرة</li><li>${ic('star')}${T('لمّ', 'لمّي')} التلات نجوم اللي في الطريق</li></ul>${save.best[n] ? `<p class="bst">أحسن نتيجة: ${num(save.best[n])}</p>` : ''}`;
  show('intro'); if (L.boss >= 0) { const x = $('bc').getContext('2d'); x.translate(260, 418); x.lineJoin = 'round'; BOSS[L.boss].draw(x, .4, false); }
}
function start(n) { cur = n; audio(); newGame(n); mode = 'play'; acc = 0; $('toast').className = ''; show(''); toast(LEVELS[n - 1].name, 1500); }
function pause() { if (mode !== 'play' || G.ended) return; mode = 'pause'; show('pause'); }
function resume() { mode = 'play'; acc = 0; show(''); }
function finish() {
  const L = G.L, n = L.n; mode = 'end'; const sc = Math.round(G.score);
  if (G.ended === 'win') {
    const st = 1 + (G.hits <= 1 ? 1 : 0) + (G.stars >= 3 ? 1 : 0), rec = sc > (save.best[n] || 0); save.stars[n] = Math.max(st, save.stars[n] || 0); save.best[n] = Math.max(sc, save.best[n] || 0); store();
    $('wt').textContent = n === 20 ? `${T('خلّصت', 'خلّصتي')} اللعبة يا ${who()}!` : `برافو يا ${who()}!`; $('ws').innerHTML = stars3(st, 'big');
    $('wd').innerHTML = stats(sc) + (rec ? '<p class="bst">رقم قياسي جديد!</p>' : ''); $('nx').hidden = n === 20; $('wa').textContent = T('العب تاني', 'العبي تاني'); show('win'); face('wf', 'cheer');
  } else { $('ot').textContent = `يا خسارة يا ${who()}!`; $('om').textContent = G.dist > L.dist * .7 ? T('كنت قرّبت توصل', 'كنتي قرّبتي توصلي') : 'ولا يهمك، المرة الجاية أحسن'; $('od').innerHTML = stats(sc); $('oa').textContent = T('جرّب تاني', 'جرّبي تاني'); show('over'); face('of', 'scared'); }
}
const stats = sc => `<dl><div><dt>النقط</dt><dd>${num(sc)}</dd></div><div><dt>المسافة</dt><dd>${num(G.dist)} متر</dd></div><div><dt>العملات</dt><dd>${num(G.coins)}</dd></div></dl>`;
function face(id, ex, t = time) { const c = $(id), x = c.getContext('2d'), k = c.width / 270; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(k, 0, 0, k, c.width / 2, c.height * .53); headFront(x, ex, t); }
const hv = {}; const set = (id, v) => { if (hv[id] !== v) { hv[id] = v; $(id).textContent = v; } };
let faceT = 0;
function hud(force) {
  if (force) for (const k in hv) delete hv[k]; const L = G.L; set('hs', num(G.score)); set('hd', `${num(Math.min(G.dist, L.dist))} / ${num(L.dist)} متر`); set('hc', `${num(G.coins)} / ${num(L.coins)}`); $('cw').classList.toggle('ok', G.coins >= L.coins);
  $('bar').style.transform = `scaleX(${Math.min(1, G.dist / L.dist)})`; const k = G.lives + '-' + G.stars; if (hv.k !== k) { hv.k = k; $('hl').innerHTML = [0, 1, 2].map(i => ic(i < G.lives ? 'heart' : 'heartOff')).join(''); $('hl').setAttribute('aria-label', `${num(G.lives)} من ٣ أرواح`); $('hst').innerHTML = [0, 1, 2].map(i => ic(i < G.stars ? 'star' : 'starOff')).join(''); }
  const p = Object.keys(PUT).filter(q => G.pu[q] > 0), pk = p.join(); if (hv.p !== pk) { hv.p = pk; $('pus').innerHTML = p.map(q => `<span>${ic(q)}<i><u data-p="${q}"></u></i></span>`).join(''); } $('pus').querySelectorAll('u').forEach(u => u.style.transform = `scaleX(${G.pu[u.dataset.p] / PUT[u.dataset.p]})`);
  const b = G.boss; $('bhp').hidden = !b; $('hud').classList.toggle('bf', !!b); if (b) { set('bnm', b.def.name); $('bb').style.transform = `scaleX(${Math.max(0, b.hp / b.def.hp)})`; }
  if (force || time - faceT > .08 || time < faceT) { faceT = time; face('hf', G.hurtT > 0 || G.lives <= 0 ? 'scared' : G.py > 0 ? 'jump' : G.slide > 0 ? 'cheer' : 'run'); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; audio(); sfx('tap'); const a = b.dataset.a;
  if (b.dataset.n) { const n = +b.dataset.n; if (n <= unlocked()) goIntro(n); else toast(`${T('خلّص', 'خلّصي')} المستوى اللي قبله الأول`); }
  if (a === 'play') save.g ? goMap() : goProfile(); if (a === 'edit') goProfile(); if (a === 'title') goTitle(); if (a === 'map') goMap(); if (a === 'go') start(cur); if (a === 'pause') pause(); if (a === 'resume') resume(); if (a === 'again') start(cur); if (a === 'next') goIntro(cur + 1);
  if (a === 'snd') { save.mute = !save.mute; store(); if (master) master.gain.value = save.mute ? 0 : .5; label(); }
});
$('pf').addEventListener('submit', e => { e.preventDefault(); const g = document.querySelector('[name=g]:checked'); if (!g) { $('perr').textContent = 'لازم تختار ولد أو بنت'; return; } save.name = $('pname').value.trim().slice(0, 14); save.g = g.value; store(); label(); document.activeElement.blur(); goMap(); });

// ===== Main loop =====
let last = 0, acc = 0; const STEP = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (mode === 'play') { acc += dt; while (acc >= STEP && mode === 'play') { update(STEP); acc -= STEP; } if (G) render(); }
  else if (G) { if (mode === 'end') { time += dt; fx(dt); if (G.ended === 'win' && Math.random() < .3) G.parts.push({ x: rnd(0, W), y: -10, vx: rnd(-40, 40), vy: rnd(120, 260), r: rnd(5, 9), life: 3, l: 3, c: pick(['#ffe45c', '#ff5a7a', '#54f0ff', '#7dff9a']), spin: 1 }); } render(); }
  else if (mode === 'title' || mode === 'form' || mode === 'intro') { time += dt; renderTitle(); }
}
goTitle(); requestAnimationFrame(frame);
// Signs are painted with the web font, so repaint them once it has loaded
if (document.fonts && document.fonts.load) document.fonts.load('40px Lalezar', 'كشري').then(() => { for (const k in cache) delete cache[k]; }).catch(() => { });
