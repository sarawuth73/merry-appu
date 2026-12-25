/* ===== shared engine for all Appu pages ===== */
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const PAGES = ['index.html', 'garden.html', 'cat.html', 'sky.html', 'claw.html', 'whack.html', 'ferris.html', 'heart.html'];

/* ---------- photos of Appu (cropped from img/) ---------- */
const PHOTOS = [
  { p: 'img/cut/p01.jpg', f: 'img/cut/f01.jpg', cap: 'ยิ้มแบบนี้ ใครจะไปไหว 😆' },
  { p: 'img/cut/p02.jpg', f: 'img/cut/f02.jpg', cap: 'ทำปากจู๋แล้วชูสองนิ้ว ท่าประจำ ✌️' },
  { p: 'img/cut/p03.jpg', f: 'img/cut/f03.jpg', cap: 'ยิ้มทีเห็นเหล็กดัดฟัน น่ารักไปอีก 😁' },
  { p: 'img/cut/p04.jpg', f: 'img/cut/f04.jpg', cap: 'เอียงคอนิดนึง ใจเค้าก็เอียงตาม 🥺' },
  { p: 'img/cut/p05.jpg', f: 'img/cut/f05.jpg', cap: 'แลบลิ้นใส่ แต่ทำไมน่ารักงี้ 😛' },
  { p: 'img/cut/p06.jpg', f: 'img/cut/f06.jpg', cap: 'มินิฮาร์ทส่งมาให้ รับไว้แล้วนะ 🫶' },
  { p: 'img/cut/p07.jpg', f: 'img/cut/f07.jpg', cap: 'ส่งจุ๊บผ่านจอมาเลย 😚' },
  { p: 'img/cut/p08.jpg', f: 'img/cut/f08.jpg', cap: 'ชี้มาที่เค้าทำไม~ เขินนะ 👉👈' },
  { p: 'img/cut/p09.jpg', f: 'img/cut/f09.jpg', cap: 'สองนิ้วสองมือ ความน่ารักคูณสอง ✌️✌️' },
  { p: 'img/cut/p10.jpg', f: 'img/cut/f10.jpg', cap: 'โหมดซนเปิดแล้ว ระวังตัวด้วย 😜' }
];
/* ---------- videos of Appu: every clip, spread evenly over the pages (not the first) ----------
   small silent copies live in vdo/sm/ (240x320, 3:4, no audio track) */
const VIDEOS = ["02_00m00_03s","03_00m21_20s","04_00m30_80s","05_00m51_83s","06_01m02_80s","07_01m06_00s","08_01m16_23s","09_01m22_33s","10_01m31_93s","11_01m40_90s","12_01m47_30s","13_02m01_37s","15_02m48_73s","16_03m10_50s","17_03m14_83s","18_03m51_33s","19_03m59_67s","202612142040","20_04m33_57s","22_05m15_17s","23_05m27_33s","26_05m49_10s","27_06m09_57s","28_06m12_73s","29_06m15_80s","30_06m31_17s","31_06m36_73s","32_06m47_60s","33_07m24_97s","34_08m10_63s","35_08m27_90s","37_08m31_13s","38_08m31_17s","39_09m38_87s","41_10m08_17s","42_10m44_33s","43_11m24_73s","44_11m27_93s","45_11m41_37s","46_11m54_03s","47_12m01_10s","48_12m14_53s","49_12m24_13s","50_12m32_47s","51_12m40_80s","52_12m54_23s","53_12m57_27s","54_13m03_03s","55_13m03_70s","56_13m27_17s","57_13m43_37s","58_13m44_13s","59_13m50_90s","60_13m51_17s","61_13m51_53s"];
const VIDEO_PAGES = ['garden.html', 'sky.html', 'claw.html', 'whack.html', 'heart.html'];   // ferris & cat show photos only
const VCAPS = [
  'แอปปู้วตัวเป็น ๆ ขยับได้ด้วย น่ารักไปอีก 🎬', 'ดูกี่รอบก็ไม่เบื่อเลยอะ 💗', 'ท่านี้ต้องเก็บไว้ดูทุกวัน 🥹',
  'ขยับนิดเดียว ใจเค้าก็ละลายแล้ว 🫠', 'คลิปนี้คือคลังความน่ารักส่วนตัว 📼', 'เล่นวนไปเลย ไม่ต้องหยุด 🔁', 'ยิ้มแบบนี้ใครจะไปไหว 😆'
];
/* the clips that belong to this page: page k of 8 gets clips k, k+8, k+16, ... */
function pageVideoNames() {
  const here = location.pathname.split('/').pop() || 'index.html';
  const k = VIDEO_PAGES.indexOf(here);
  return k < 0 ? [] : VIDEOS.filter((_, i) => i % VIDEO_PAGES.length === k);
}
let _vbox = null;
/* a muted, looping, inline video that canvases can draw from */
function makeVideo(name) {
  const v = document.createElement('video');
  v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
  v.src = `vdo/sm/${name}.mp4`;
  v.dataset.name = name;
  if (!_vbox) {
    _vbox = document.createElement('div');
    _vbox.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none;z-index:-1';
    document.body.appendChild(_vbox);
    // some browsers wait for a gesture before playing; nudge every video on the first touch
    addEventListener('pointerdown', () => _vbox.querySelectorAll('video').forEach(x => x.paused && x.play().catch(() => {})), { once: true });
  }
  _vbox.appendChild(v);
  v.play().catch(() => {});
  return v;
}
function pageVideos() { return pageVideoNames().map(makeVideo); }
const isVideo = m => m instanceof HTMLVideoElement;
const mediaReady = m => !!m && (isVideo(m) ? m.readyState >= 2 : m.complete && m.naturalWidth > 0);
const mediaW = m => isVideo(m) ? m.videoWidth : m.naturalWidth;
const mediaH = m => isVideo(m) ? m.videoHeight : m.naturalHeight;
/* draw a square, face-biased crop of an image or video into (x, y, size, size) */
function drawSquare(ctx, m, x, y, size) {
  if (!mediaReady(m)) return false;
  const w = mediaW(m), h = mediaH(m), s = Math.min(w, h);
  ctx.drawImage(m, (w - s) / 2, (h - s) * .2, s, s, x, y, size, size);
  return true;
}

/* load images for canvas use; kind = 'f' (square face) or 'p' (portrait 3:4) */
function loadPhotos(kind = 'f') {
  return Promise.all(PHOTOS.map(ph => new Promise(res => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = ph[kind];
  }))).then(list => list.filter(Boolean));
}
/* rounded rect path */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitCanvas(c) {
  const w = innerWidth, h = innerHeight;
  c.width = Math.round(w * DPR); c.height = Math.round(h * DPR);
  c.style.width = w + 'px'; c.style.height = h + 'px';
  const ctx = c.getContext('2d');
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  return ctx;
}

/* soft glow sprite, reused by every page for additive particles */
function makeGlow(color, size = 64) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, color);
  grd.addColorStop(0.5, color.replace(/[\d.]+\)$/, '0.25)'));
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  return c;
}

function heartPath(ctx, x, y, s) {
  // heart centered at (x,y), roughly s wide
  y -= s * 0.45;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x, y, x - s / 2, y, x - s / 2, y + s * 0.3);
  ctx.bezierCurveTo(x - s / 2, y + s * 0.6, x, y + s * 0.75, x, y + s);
  ctx.bezierCurveTo(x, y + s * 0.75, x + s / 2, y + s * 0.6, x + s / 2, y + s * 0.3);
  ctx.bezierCurveTo(x + s / 2, y, x, y, x, y + s * 0.3);
  ctx.closePath();
}

/* ---------- sakura petal ---------- */
class Petal {
  constructor(w, h, anywhere) { this.reset(w, h, anywhere); }
  reset(w, h, anywhere) {
    this.x = rand(-50, w + 50);
    this.y = anywhere ? rand(-h, h) : rand(-80, -20);
    this.s = rand(6, 13);
    this.vy = rand(18, 45);
    this.vx = rand(-10, 25);
    this.rot = rand(0, Math.PI * 2);
    this.vr = rand(-1.5, 1.5);
    this.flip = rand(0, Math.PI * 2);
    this.vf = rand(1.5, 4);
    this.sway = rand(0, 10);
    this.hue = rand(335, 355);
    this.light = rand(78, 90);
  }
  update(dt, w, h, wind = 0) {
    this.sway += dt;
    this.x += (this.vx + Math.sin(this.sway * 1.3) * 20 + wind) * dt;
    this.y += this.vy * dt;
    this.rot += this.vr * dt;
    this.flip += this.vf * dt;
    if (this.y > h + 30 || this.x > w + 80 || this.x < -80) this.reset(w, h, false);
  }
  draw(ctx) {
    const s = this.s;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.scale(Math.cos(this.flip), 1);
    ctx.fillStyle = `hsl(${this.hue},95%,${this.light}%)`;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(s * 0.9, s * 0.4, s * 0.7, -s * 0.8, s * 0.18, -s);
    ctx.lineTo(0, -s * 0.72);
    ctx.lineTo(-s * 0.18, -s);
    ctx.bezierCurveTo(-s * 0.7, -s * 0.8, -s * 0.9, s * 0.4, 0, s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.15, -s * 0.1, s * 0.18, s * 0.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/* ---------- tiny synth for cute sounds ---------- */
const Sound = {
  ctx: null,
  on: localStorage.getItem('appu-sound') !== 'off',
  ensure() {
    if (!this.on) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  chime(base = 880) {
    const ac = this.ensure(); if (!ac) return;
    const notes = [1, 1.25, 1.5];
    notes.forEach((m, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.value = base * m;
      const t = ac.currentTime + i * 0.06;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + 1);
    });
  },
  pop() {
    const ac = this.ensure(); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle';
    const t = ac.currentTime;
    o.frequency.setValueAtTime(500, t);
    o.frequency.exponentialRampToValueAtTime(1400, t + 0.12);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(g).connect(ac.destination);
    o.start(t); o.stop(t + 0.3);
  }
};

/* ---------- cursor / touch sparkle trail (overlay canvas) ---------- */
const FX = (() => {
  const c = document.createElement('canvas');
  c.id = 'fx';
  let ctx, W, H;
  const parts = [];
  const glowPink = makeGlow('rgba(255,150,200,1)', 48);
  function resize() { ctx = fitCanvas(c); W = innerWidth; H = innerHeight; }
  function spawn(x, y, n, power = 1, hearts = false) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(20, 120) * power;
      parts.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20 * power,
        life: 1, decay: rand(0.8, 1.6), s: rand(3, 8) * (hearts ? 1.6 : 1),
        heart: hearts && Math.random() < 0.6, hue: rand(320, 355)
      });
    }
  }
  let last = performance.now();
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= p.decay * dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.vy += 60 * dt; p.vx *= 0.97; p.vy *= 0.97;
      p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = p.life;
      if (p.heart) {
        ctx.fillStyle = `hsl(${p.hue},100%,72%)`;
        heartPath(ctx, p.x, p.y, p.s * 2);
        ctx.fill();
      } else {
        const s = p.s * 3 * p.life;
        ctx.drawImage(glowPink, p.x - s / 2, p.y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(loop);
  }
  let lastTrail = 0;
  addEventListener('pointermove', e => {
    const t = performance.now();
    if (t - lastTrail > 30) { spawn(e.clientX, e.clientY, 1, 0.3); lastTrail = t; }
  });
  addEventListener('resize', resize);
  return {
    mount() { document.body.appendChild(c); resize(); requestAnimationFrame(loop); },
    burst(x, y, n = 18, power = 1.4) { spawn(x, y, n, power, true); }
  };
})();

/* ---------- page transitions + nav ---------- */
function go(url, x, y) {
  const cur = document.getElementById('curtain');
  cur.style.setProperty('--cx', (x ?? innerWidth / 2) + 'px');
  cur.style.setProperty('--cy', (y ?? innerHeight / 2) + 'px');
  cur.classList.remove('open');
  Sound.chime(660);
  setTimeout(() => { location.href = url; }, 950);
}

function setupPage({ light = false } = {}) {
  document.body.classList.add(light ? 'light' : 'dark');

  const cur = document.createElement('div');
  cur.id = 'curtain';
  document.body.appendChild(cur);
  requestAnimationFrame(() => requestAnimationFrame(() => cur.classList.add('open')));
  addEventListener('pageshow', e => { if (e.persisted) cur.classList.add('open'); });

  // nav dots
  const here = location.pathname.split('/').pop() || 'index.html';
  const dots = document.createElement('nav');
  dots.className = 'dots';
  PAGES.forEach(p => {
    const a = document.createElement('a');
    a.href = p;
    if (p === here) a.className = 'on';
    a.addEventListener('click', ev => { ev.preventDefault(); if (p !== here) go(p, ev.clientX, ev.clientY); });
    dots.appendChild(a);
  });
  document.body.appendChild(dots);

  // always-visible back / next buttons
  const idx = PAGES.indexOf(here);
  [[-1, '‹', 'ย้อนกลับ', 'pager pg-prev'], [1, '›', 'ถัดไป', 'pager pg-next']].forEach(([d, arrow, label, cls]) => {
    const target = PAGES[idx + d];
    if (idx < 0 || !target) return;
    const b = document.createElement('button');
    b.className = cls;
    b.setAttribute('aria-label', label);
    b.innerHTML = d < 0 ? `<i>${arrow}</i><span>${label}</span>` : `<span>${label}</span><i>${arrow}</i>`;
    b.addEventListener('click', e => { e.stopPropagation(); go(target, e.clientX, e.clientY); });
    b.addEventListener('pointerdown', e => e.stopPropagation());
    document.body.appendChild(b);
  });

  // sound toggle
  const sb = document.createElement('button');
  sb.className = 'sound';
  sb.setAttribute('aria-label', 'เปิด/ปิดเสียง');
  const paint = () => sb.textContent = Sound.on ? '🔔' : '🔕';
  paint();
  sb.addEventListener('click', e => {
    e.stopPropagation();
    Sound.on = !Sound.on;
    localStorage.setItem('appu-sound', Sound.on ? 'on' : 'off');
    paint();
    if (Sound.on) Sound.chime();
  });
  document.body.appendChild(sb);

  // any [data-go] button
  document.querySelectorAll('[data-go]').forEach(b => {
    b.addEventListener('click', e => { e.stopPropagation(); go(b.dataset.go, e.clientX, e.clientY); });
  });

  FX.mount();
}

/* message bubble helper: say(text) or say(text, photoUrl) */
function makeBubble() {
  const b = document.createElement('div');
  b.className = 'bubble';
  document.body.appendChild(b);
  let timer;
  return (text, img) => {
    b.classList.remove('show');
    clearTimeout(timer);
    setTimeout(() => {
      b.innerHTML = '';
      b.classList.toggle('has-pic', !!img);
      if (img) {
        const pic = document.createElement('img');
        pic.src = img; pic.alt = '';
        b.appendChild(pic);
      }
      const span = document.createElement('span');
      span.textContent = text;
      b.appendChild(span);
      b.classList.add('show');
      timer = setTimeout(() => b.classList.remove('show'), img ? 5200 : 4200);
    }, 120);
  };
}
