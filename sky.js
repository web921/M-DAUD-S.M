/* =====================================================================
   JASADAUD.ONLINE — sky.js  ·  Engine "Ocean Infinity · Living World"
   ---------------------------------------------------------------------
   - Membaca jam LOKAL perangkat (new Date()) → fase langit, posisi
     matahari/bulan, warna langit & laut (interpolasi, bukan ganti class).
   - Update tiap 30 detik + saat tab aktif lagi. Tanpa refresh halaman.
   - Bintang = canvas ringan (berhenti saat siang / tab tidak aktif).
   - Pratinjau waktu (untuk uji desain): tambahkan  ?jam=18:30  di URL.
   - v27: membangun KEHIDUPAN (karang, kawanan ikan, penyu, yacht) sekali; semua gerak = animasi CSS transform.
   ===================================================================== */
(function () {
  'use strict';
  if (window.LivingSky) return;

  var root = document.documentElement, RS = root.style;
  var $ = function (id) { return document.getElementById(id); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = matchMedia('(pointer: coarse)').matches;
  var cores = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8;
  var sv = false; try { sv = !!(navigator.connection && navigator.connection.saveData) || sessionStorage.getItem('jd-lite') === '1'; } catch (e) {}
  var lite = (coarse && cores <= 4) || mem <= 2 || sv;
  if (lite) root.classList.add('lite');
  /* Parallax latar dijalankan browser (compositor) lewat scroll-timeline bila didukung: tidak lagi dikejar JS tiap frame = tidak patah-patah. Fallback: JS lama. */
  var STL = false;
  try { STL = !reduce && !!(window.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()')); } catch (e) {}
  if (STL) root.classList.add('stl');

  /* ---------- util ---------- */
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var C = function (h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
  var mix = function (a, b, k) {
    if (typeof a === 'number') return lerp(a, b, k);
    var o = [], i; for (i = 0; i < a.length; i++) o.push(lerp(a[i], b[i], k)); return o;
  };
  var rgb = function (c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; };
  var trip = function (c) { return Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]); };
  var hex = function (c) { return '#' + c.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); };

  /* ---------- palet per jam (keyframe) ----------
     st/sm/sl/sh = langit atas/tengah/bawah/horizon · o0..o4 = laut dari permukaan ke dasar
     ch/cl = awan terang/gelap · co = opasitas awan · tn = tint kaca · fm = busa · gl = cahaya horizon */
  function K(h, st, sm, sl, sh, o0, o1, o2, o3, o4, ch, cl, co, tn, fm, gl, gop) {
    return { h: h, st: C(st), sm: C(sm), sl: C(sl), sh: C(sh), o0: C(o0), o1: C(o1), o2: C(o2), o3: C(o3), o4: C(o4),
      ch: C(ch), cl: C(cl), co: co, tn: tn, fm: fm, gl: gl, gop: gop };
  }
  var NIGHT = ['#030918', '#081a45', '#102a64', '#1a3b82', '#142f6a', '#0a2050', '#061336', '#030a1c', '#010309', '#9fb2e0', '#34457a', .34, [4, 10, 30], [170, 196, 255], [120, 150, 230], .10];
  var N0 = K.apply(null, [0].concat(NIGHT)), N1 = K.apply(null, [4.5].concat(NIGHT)), N2 = K.apply(null, [19.9].concat(NIGHT)), N3 = K.apply(null, [24].concat(NIGHT));
  var STOPS = [
    N0, N1,
    K(5.2, '#0a1840', '#1c2f6e', '#5a4f8f', '#d98a72', '#7a5f8f', '#2a3a78', '#122052', '#07102c', '#020512', '#d9b4cf', '#6a5a98', .55, [14, 18, 52], [230, 180, 200], [255, 150, 110], .45),   // fajar
    K(5.9, '#1f4f9c', '#5088c8', '#f2a47c', '#ffcb8c', '#eaa583', '#3f80b2', '#1d5088', '#0b2853', '#030d22', '#ffe3c8', '#e8a2a0', .88, [22, 40, 92], [255, 216, 176], [255, 172, 96], .75),   // sunrise
    K(6.9, '#2a78d0', '#62a8ec', '#bfe0fa', '#ffe6b8', '#86d4e2', '#22a0c6', '#0f64a8', '#0a3a74', '#031530', '#ffffff', '#d4e6f8', .95, [10, 46, 104], [255, 255, 255], [255, 236, 190], .42),  // pagi awal
    K(8.6, '#1b6fd6', '#4a9aef', '#9fd0f8', '#cfeaff', '#58c8de', '#169cc4', '#0d62a6', '#082f6a', '#020f28', '#ffffff', '#dae9f9', .96, [8, 44, 102], [255, 255, 255], [255, 244, 214], .26),     // pagi
    K(12, '#1565c8', '#3b8fe6', '#8ec6f5', '#c9e6ff', '#4fd2e4', '#10a4ca', '#0b5fa8', '#072c66', '#020d26', '#ffffff', '#dbe9f8', .97, [8, 42, 98], [255, 255, 255], [255, 246, 220], .20),        // siang
    K(15, '#1966c6', '#4796e0', '#a6cdee', '#f0e0b8', '#58c2d0', '#139ec2', '#0c5fa4', '#082c64', '#020d26', '#fffaf0', '#e4e6ee', .95, [10, 42, 96], [255, 252, 240], [255, 232, 170], .30),        // sore awal
    K(16.6, '#2a62b4', '#5a96d4', '#e4d09c', '#ffd68a', '#d8c48e', '#2c92b6', '#14609a', '#0a2f62', '#030f26', '#fff1d2', '#e6caa4', .92, [18, 44, 92], [255, 226, 170], [255, 206, 122], .55),     // biru keemasan
    K(17.6, '#34407f', '#a24f90', '#f08c5c', '#ffb04a', '#efa066', '#4c4a9e', '#28296c', '#10143a', '#04061a', '#ffc8a0', '#c4709c', .90, [38, 22, 70], [255, 190, 150], [255, 140, 62], .85),       // sunset
    K(18.4, '#161d52', '#3a2f7a', '#a14f86', '#f08a6a', '#8c5088', '#2d2f78', '#171a50', '#0a0d2c', '#03040f', '#c9a0c4', '#5c4a8c', .62, [26, 16, 60], [215, 155, 190], [235, 125, 120], .60),      // senja
    K(19.1, '#0a1238', '#1a2468', '#3b3a86', '#8a5090', '#3a3a86', '#1b2060', '#0d1240', '#060822', '#020309', '#8a90c8', '#3a4278', .45, [10, 14, 45], [150, 170, 240], [160, 110, 190], .28),       // twilight
    N2, N3
  ];

  function palette(t) {
    var i = 0; while (i < STOPS.length - 2 && t >= STOPS[i + 1].h) i++;
    var a = STOPS[i], b = STOPS[i + 1];
    var k = smooth(a.h, b.h, t), o = {}, key;
    for (key in a) if (key !== 'h') o[key] = mix(a[key], b[key], k);
    return o;
  }

  /* ---------- astronomi sederhana ----------
     Menghadap ke laut utara (mis. Teluk Jakarta): matahari terbit di KANAN, terbenam di KIRI. */
  var RISE = 5.6, SET = 18.25, M_RISE = 18.2, M_LEN = 6.0 + 24 - 18.2;
  var sunAlt = function (t) { return Math.sin(Math.PI * clamp((t - RISE) / (SET - RISE), -0.3, 1.3)); };
  var sunU = function (t) { return clamp((t - RISE) / (SET - RISE), 0, 1); };
  function moonU(t) { return ((t - M_RISE + 24) % 24) / M_LEN; }
  var moonAlt = function (u) { return Math.sin(Math.PI * clamp(u, -0.3, 1.3)); };

  function phaseName(t) {
    if (t >= 5 && t < 7) return 'Matahari terbit';
    if (t >= 7 && t < 10) return 'Pagi';
    if (t >= 10 && t < 15) return 'Siang';
    if (t >= 15 && t < 17) return 'Sore';
    if (t >= 17 && t < 18.5) return 'Matahari terbenam';
    if (t >= 18.5 && t < 19) return 'Senja';
    return 'Malam';
  }
  function tzLabel() {
    try {
      var z = Intl.DateTimeFormat().resolvedOptions().timeZone;
      var m = { 'Asia/Jakarta': 'WIB', 'Asia/Pontianak': 'WIB', 'Asia/Makassar': 'WITA', 'Asia/Jayapura': 'WIT' };
      if (m[z]) return m[z];
      var p = new Intl.DateTimeFormat('id-ID', { timeZoneName: 'short' }).formatToParts(new Date()).filter(function (x) { return x.type === 'timeZoneName'; })[0];
      return p ? p.value : z;
    } catch (e) { return ''; }
  }

  /* waktu: jam perangkat; ?jam=HH:MM hanya untuk pratinjau desain */
  var FORCE = null, SPEED = 0, T0 = Date.now();
  try {
    var sp = new URLSearchParams(location.search), q = sp.get('jam');
    if (q) { var pm = q.replace(',', '.').split(':'); FORCE = pm.length > 1 ? (+pm[0] + (+pm[1]) / 60) : +pm[0]; if (isNaN(FORCE)) FORCE = null; }
    if (FORCE !== null && +sp.get('speed') > 0) SPEED = +sp.get('speed');   // ?jam=17:00&speed=600 → 1 detik nyata = 10 menit
  } catch (e) {}
  function nowHours() {
    if (FORCE !== null) return ((FORCE + SPEED * (Date.now() - T0) / 3600000 % 24 + 24) % 24);
    var d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  }

  /* ---------- elemen ---------- */
  var ST = window.DeepState = window.DeepState || {};
  var abyssEl = $('abyss'), seabedEl = $('seabed'), gaugeM = $('gm'), gaugeD = $('gd'), scene = $('scene'), sunEl = $('sun'), moonEl = $('moon'), cloudsEl = $('clouds'), wavesEl = $('waves');
  var reefEl = $('reef'), rfishEl = $('rfish'), afishEl = $('afish'), cor1 = $('corals'), cor2 = $('corals2'), jelList = [];
  var gSun = $('glintSun'), gMoon = $('glintMoon'), shade = $('shade'), shoot = $('shoot'), cvs = $('stars');
  var metaTheme = document.querySelector('meta[name=theme-color]');
  if (!scene || !sunEl) return;
  var ctx = cvs && cvs.getContext ? cvs.getContext('2d') : null;

  var W = 0, H = 0, hz = 0, seaH = 0, apexY = 96, lastW = 0, lastH = 0;
  var starA = 0, tr = 0, stars = [], cw = 0, chh = 0;
  var rnd = function () { return Math.random(); };

  /* ---------- layout & pembangunan elemen (sekali / saat resize) ---------- */
  function layout() {
    W = innerWidth; H = innerHeight; lastW = W; lastH = H;
    var small = W < 700;
    var hzT = small ? 0.43 : 0.5, h1 = document.querySelector('#home h1');
    if (h1) {                                   /* horizon tepat di bawah judul hero (tidak memotong tulisan) */
      var top = 0, e = h1; while (e) { top += e.offsetTop || 0; e = e.offsetParent; }
      hzT = clamp((top + h1.offsetHeight + 16) / H, 0.34, 0.62);
    }
    hz = Math.round(H * hzT);
    seaH = Math.round(H * 2.4);
    apexY = Math.max(98, hz * 0.27);
    RS.setProperty('--hz', hz + 'px'); RS.setProperty('--sea-h', seaH + 'px'); RS.setProperty('--vh', H + 'px');
    buildStars(); buildGlints(); measure(true);
  }

  function buildStars() {
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);
    cw = W; chh = hz;
    cvs.width = Math.round(cw * dpr); cvs.height = Math.round(chh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = clamp(Math.round(cw * chh / (lite ? 17000 : 11500)), 45, lite ? 85 : 150), i, cols = ['255,255,255', '200,220,255', '255,236,205'];
    stars = [];
    for (i = 0; i < n; i++) {
      var y = Math.pow(rnd(), 1.3) * chh, big = rnd() > 0.965;
      stars.push({ x: rnd() * cw, y: y, r: big ? 1.3 + rnd() * .8 : .3 + Math.pow(rnd(), 2) * .9, b: .25 + Math.pow(rnd(), 1.6) * .75,
        sp: .0008 + rnd() * .0026, ph: rnd() * 6.28, ext: 1 - 0.88 * Math.pow(y / chh, 2.4), c: cols[(rnd() * 3) | 0], big: big });
    }
    drawStars(0);
  }
  function drawStars(ts) {
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, chh);
    if (starA < 0.01) return;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], tw = reduce ? 1 : .55 + .45 * Math.sin(ts * s.sp + s.ph), a = s.b * tw * starA * s.ext;
      if (a < .02) continue;
      ctx.fillStyle = 'rgba(' + s.c + ',' + a.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.2832); ctx.fill();
      if (s.big) { ctx.fillStyle = 'rgba(' + s.c + ',' + (a * .22).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 3.4, 0, 6.2832); ctx.fill(); }
    }
  }

  var raf = 0, lastTs = 0;
  function loop(ts) { raf = requestAnimationFrame(loop); if (ts - lastTs < 130) return; lastTs = ts; drawStars(ts); }
  function syncLoop() {
    var run = !reduce && starA > 0.01 && !document.hidden && tr < hz;
    if (run && !raf) raf = requestAnimationFrame(loop);
    else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function buildGlints() {
    var n = W < 700 ? 6 : lite ? 8 : 14, maxW = clamp(W * 0.22, 110, 330);
    [gSun, gMoon].forEach(function (el) {
      if (!el) return; el.textContent = '';
      var frag = document.createDocumentFragment(), i;
      for (i = 0; i < n; i++) {
        var f = (i + .5) / n, b = document.createElement('b'), du = 2 + rnd() * 3.4;
        b.style.cssText = '--y:' + (Math.pow(f, 1.55) * 100).toFixed(1) + '%;--w:' + (lerp(maxW * .1, maxW, Math.pow(f, .9)) * (.6 + .6 * rnd())).toFixed(1) +
          ';--h:' + lerp(1.6, 5.2, f).toFixed(1) + ';--j:' + ((rnd() - .5) * maxW * .2).toFixed(1) + ';--f:' + (1 - Math.pow(f, 1.3) * .85).toFixed(2) +
          ';--du:' + du.toFixed(2) + 's;--de:' + (-rnd() * du).toFixed(2) + 's';
        frag.appendChild(b);
      }
      el.appendChild(frag);
    });
  }

  function buildWaves() {
    var L = [ // top(vh), tinggi(vh), harmonik [k1,k2,k3], amplitudo, detik drift, arah, opasitas, detik bob
      [.006, .05, [12, 18, 30], 4, 70, 'normal', .55, 6.5], [.03, .06, [8, 15, 24], 5, 54, 'reverse', .6, 8.2], [.07, .08, [6, 11, 20], 6, 44, 'normal', .65, 7.1],
      [.12, .10, [4, 9, 14], 8, 36, 'reverse', .7, 9.3], [.19, .13, [3, 7, 13], 10, 29, 'normal', .75, 8.6], [.28, .16, [2, 5, 9], 13, 24, 'reverse', .8, 10.4], [.40, .20, [2, 3, 7], 16, 19, 'normal', .85, 11.7]];
    /* v22: ombak dikurangi — HP/lite 3 lapis (tipis di atas, tebal di bawah), PC 5 lapis */
    if (lite || innerWidth < 700) L = [L[0], L[3], L[6]];
    else L = L.filter(function (_, i) { return i !== 1 && i !== 4; });
    wavesEl.innerHTML = L.map(function (w, n) {
      var h = w[2], A = w[3], d = '', x, y, ph = [n * 1.7, n * 2.9 + 1, n * .7 + 2.2];
      for (x = 0; x <= 1440; x += 10) {
        // k = jumlah siklus per 720 unit → pola berulang mulus; tiga harmonik beramplitudo berbeda
        y = 50 + A * (.55 * Math.sin(6.2832 * h[0] * x / 720 + ph[0]) + .3 * Math.sin(6.2832 * h[1] * x / 720 + ph[1]) + .15 * Math.sin(6.2832 * h[2] * x / 720 + ph[2]));
        d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
      }
      return '<svg class="wave" viewBox="0 0 1440 100" preserveAspectRatio="none" style="top:calc(var(--vh)*' + w[0] + ');height:calc(var(--vh)*' + w[1] +
        ');--sp:' + w[4] + 's;--dir:' + w[5] + ';--bb:' + w[7] + 's;opacity:' + w[6] + '"><path class="f" d="' + d + 'V100H0Z"/><path class="l" d="' + d + '"/></svg>';
    }).join('');
  }

  function buildClouds() {
    var CL = [ // img, lebar(vw), top(%), durasi(s), opasitas, posisi awal(0..1)
      [3, 46, 8, 210, .95, .05], [1, 34, 30, 260, .85, .3], [2, 28, 52, 320, .7, .55], [1, 22, 68, 400, .55, .8],
      [3, 26, 18, 300, .8, .2], [2, 40, 40, 240, .7, .65], [1, 18, 80, 480, .45, .45]];
    var AR = { 1: 2.564, 2: 1.933, 3: 1.634 }, small = innerWidth < 700, k = small ? 1.75 : 1;
    if (lite || small) CL = CL.slice(0, 5);
    cloudsEl.innerHTML = CL.map(function (c) {
      return '<i class="cloud" style="--img:url(img/cloud' + c[0] + '.webp);--ar:' + AR[c[0]] + ';--w:' + (c[1] * k).toFixed(0) + ';--t:' + c[2] + ';--o:' + c[4] +
        ';--du:' + c[3] + 's;--de:-' + (c[3] * c[5]).toFixed(0) + 's;--x0:' + Math.round(lerp(-25, 95, c[5])) + '"></i>';
    }).join('');
  }


  /* ---------- v27: KEHIDUPAN — karang, kawanan ikan, penyu (dibangun sekali; gerak = animasi CSS transform) ---------- */
  function mkRnd(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var CPAL = ['#ff5f8a', '#ff8a4c', '#b46bff', '#22b8e8', '#ff4d6d', '#f78fb3'], CTIP = ['#ffd0dd', '#ffe0bd', '#ead3ff', '#b9f4ff', '#ffc2cc', '#ffe0ec'], CBACK = ['#3f78b8', '#4a86c4', '#5b73bd', '#3a93b9'];
  var CW = [15, 10.5, 7.2, 5];
  /* karang digambar dari goresan (stroke) yang dikelompokkan per warna & tebal => hanya ±30 elemen SVG, statis */
  function coralArt(seed, n) {
    var r = mkRnd(seed), out = '<defs><linearGradient id="cr' + seed + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d4a82"/><stop offset=".55" stop-color="#06284f"/><stop offset="1" stop-color="#031230" stop-opacity="0"/></linearGradient></defs>';
    out += '<path d="M0 220V170Q90 152 190 172T400 166T620 174T820 162T1010 172T1200 160V220Z" fill="url(#cr' + seed + ')"/>';
    function branch(G, x, y, len, ang, dep, maxd, key) {
      var x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len, k = key + '_' + dep;
      var seg = 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1);
      G[k] = (G[k] || '') + seg;
      if (dep >= maxd - 1 && key[0] === 'f') G['tip' + key + '_' + dep] = (G['tip' + key + '_' + dep] || '') + seg;
      if (dep < maxd) {
        branch(G, x2, y2, len * .8, ang - .3 - r() * .2, dep + 1, maxd, key); branch(G, x2, y2, len * .78, ang + .28 + r() * .24, dep + 1, maxd, key);
        if (r() < .5) branch(G, x2, y2, len * .62, ang + (r() - .5) * .16, dep + 1, maxd, key);
      }
    }
    [[.72, 0, .85], [1.15, 1, 1]].forEach(function (L) {
      var sc = L[0], front = L[1], G = {}, extra = '', i;
      var nn = front ? Math.round(n * .85) : n;
      for (i = 0; i < nn; i++) {
        var x = (i + .5) / nn * 1200 + (r() - .5) * 70, y = (front ? 184 : 172) + r() * 14, c = (r() * 6) | 0, key = front ? 'f' + c : 'b' + (c & 3), t = r();
        if (t < .42) branch(G, x, y, (26 + r() * 26) * sc, -1.5708 + (r() - .5) * .4, 0, 3, key);
        else if (t < .64) {                                     /* kipas laut */
          var k, kk = 'p' + key, d = '';
          for (k = -5; k <= 5; k++) { var a = -1.5708 + k * .17, ln = (44 + r() * 14) * sc; d += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + (x + Math.cos(a) * ln).toFixed(1) + ' ' + (y + Math.sin(a) * ln).toFixed(1); }
          for (k = 0; k < 2; k++) { var f = .55 + k * .4, ln2 = 52 * sc * f; d += 'M' + (x + Math.cos(-1.5708 - .85) * ln2).toFixed(1) + ' ' + (y + Math.sin(-1.5708 - .85) * ln2).toFixed(1) + 'Q' + x.toFixed(1) + ' ' + (y - ln2 * 1.25).toFixed(1) + ' ' + (x + Math.cos(-1.5708 + .85) * ln2).toFixed(1) + ' ' + (y + Math.sin(-1.5708 + .85) * ln2).toFixed(1); }
          G[kk + '_3'] = (G[kk + '_3'] || '') + d;
        } else if (t < .74) {                                   /* spons tabung */
          var m, tk = 'u' + key; for (m = 0; m < 4; m++) { var tx = x + (m - 1.5) * 13 * sc, th = (20 + r() * 30) * sc; G[tk + '_0'] = (G[tk + '_0'] || '') + 'M' + tx.toFixed(1) + ' ' + y.toFixed(1) + 'L' + tx.toFixed(1) + ' ' + (y - th).toFixed(1); }
        } else {                                                /* karang otak */
          var rx = (26 + r() * 20) * sc, ry = rx * .62, col = front ? CPAL[c] : CBACK[c & 3];
          extra += '<ellipse cx="' + x.toFixed(0) + '" cy="' + (y - ry * .35).toFixed(0) + '" rx="' + rx.toFixed(0) + '" ry="' + ry.toFixed(0) + '" fill="' + col + '"' + (front ? '' : ' opacity=".8"') + '/>';
          if (front) extra += '<path d="M' + (x - rx * .6).toFixed(0) + ' ' + (y - ry * .7).toFixed(0) + 'Q' + x.toFixed(0) + ' ' + (y - ry * 1.5).toFixed(0) + ' ' + (x + rx * .6).toFixed(0) + ' ' + (y - ry * .7).toFixed(0) + 'M' + (x - rx * .75).toFixed(0) + ' ' + (y - ry * .2).toFixed(0) + 'Q' + x.toFixed(0) + ' ' + (y - ry * .95).toFixed(0) + ' ' + (x + rx * .75).toFixed(0) + ' ' + (y - ry * .2).toFixed(0) + '" stroke="' + CTIP[c] + '" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>';
        }
      }
      out += '<g' + (front ? '' : ' opacity=".85"') + '>' + extra;
      for (var key2 in G) {
        var parts = key2.split('_'), kind = parts[0], dep = +parts[1], ci = front ? +(kind.slice(-1)) : +(kind.slice(-1)) & 3, tip = kind.slice(0, 3) === 'tip';
        var col2 = tip ? CTIP[ci] : front ? CPAL[ci] : CBACK[ci], wd = (kind[0] === 'u' ? 13 : CW[dep]) * (sc > 1 ? 1 : .8) * (tip ? .55 : 1);
        out += '<path d="' + G[key2] + '" stroke="' + col2 + '" stroke-width="' + wd.toFixed(1) + '" stroke-linecap="round" fill="none"/>';
        if (front && kind[0] === 'u') out += '<path d="' + G[key2] + '" stroke="' + CTIP[ci] + '" stroke-opacity=".35" stroke-width="3" stroke-linecap="round" fill="none"/>';
      }
      out += '</g>';
    });
    return out;
  }
  var FP = { y: ['#ffd43b', '#ff9f1c'], b: ['#5fe3ff', '#2f84e6'], o: ['#ff935c', '#e0522b'], s: ['#d6ebff', '#86a9d6'], g: ['#a4efae', '#3da86b'] };
  function school(o) {
    var pl = FP[o.k], i, h = '<div class="school' + (o.rev ? ' rev' : '') + '" style="--y:' + o.y + '%;--du:' + o.du + 's;--de:-' + o.de + 's;--w:' + o.w + 'px;--h:' + o.h + 'px;--o:' + o.op + ';--bb:' + (4.5 + rnd() * 3).toFixed(1) + 's;--x0:' + ((10 + rnd() * 70) | 0) + 'vw"><div class="sw">';
    for (i = 0; i < o.n; i++) {
      var sz = o.sz * (.82 + rnd() * .36);
      h += '<svg class="fsh" viewBox="0 0 60 34" style="left:' + (rnd() * (o.w - sz)).toFixed(0) + 'px;top:' + (rnd() * (o.h - sz * .57)).toFixed(0) + 'px;width:' + sz.toFixed(0) + 'px;--fb:' + pl[0] + ';--ff:' + pl[1] + '"><use href="#fish"/></svg>';
    }
    return h + '</div></div>';
  }
  function buildLife() {
    var small = W < 700, h = '';
    if (rfishEl) {
      if (lite) h = school({ n: 4, k: 'y', y: 44, du: 90, de: 30, rev: 0, w: 110, h: 54, sz: 26, op: 1 });
      else {
        h = school({ n: small ? 4 : 6, k: 'y', y: 38, du: 70, de: 22, rev: 0, w: small ? 110 : 170, h: small ? 54 : 78, sz: small ? 26 : 34, op: 1 }) +
            school({ n: small ? 5 : 8, k: 'b', y: 60, du: 92, de: 61, rev: 1, w: small ? 120 : 190, h: small ? 56 : 84, sz: small ? 20 : 26, op: .9 });
        if (!small) h += school({ n: 4, k: 'o', y: 22, du: 110, de: 15, rev: 0, w: 130, h: 60, sz: 24, op: .75 });
      }
      rfishEl.innerHTML = h;
    }
    if (afishEl) afishEl.innerHTML = lite ? '' :
      school({ n: small ? 5 : 8, k: 's', y: 30, du: 62, de: 18, rev: 1, w: small ? 130 : 210, h: small ? 60 : 90, sz: small ? 24 : 32, op: .9 }) +
      school({ n: small ? 4 : 6, k: 'b', y: 72, du: 78, de: 50, rev: 0, w: small ? 110 : 170, h: small ? 54 : 70, sz: small ? 22 : 28, op: .85 }) +
      (small ? '' : school({ n: 6, k: 'g', y: 52, du: 96, de: 70, rev: 1, w: 170, h: 70, sz: 28, op: .75 }));
    var tu = $('turtle'); if (tu) tu.style.setProperty('--ty', (small ? 56 : 48) + '%');
    if (cor1) cor1.innerHTML = coralArt(7, small ? 7 : 11);
    if (cor2) cor2.innerHTML = coralArt(23, small ? 6 : 10);
    if (abyssEl) {
      var j1 = abyssEl.querySelector('.jelly.j1');
      if (j1 && !abyssEl.querySelector('.jelly.j2') && !lite && !small) { var c = j1.cloneNode(true); c.className = 'jelly j2'; j1.parentNode.insertBefore(c, j1.nextSibling); }
      jelList = [].slice.call(abyssEl.querySelectorAll('.jelly'));
    }
  }

  /* ---------- update utama ---------- */
  var first = true, infoEl = $('skyInfo');
  /* set kilau yang tidak terlihat dijeda (setelah fade-out selesai) agar tidak membuang tenaga */
  function glintOff(el, off) {
    clearTimeout(el._t);
    if (!off) el.classList.remove('off'); else if (first) el.classList.add('off'); else el._t = setTimeout(function () { el.classList.add('off'); }, 4400);
  }
  function update() {
    var t = nowHours(), alt = sunAlt(t), p = palette(t);

    RS.setProperty('--sky-top', rgb(p.st)); RS.setProperty('--sky-mid', rgb(p.sm)); RS.setProperty('--sky-low', rgb(p.sl)); RS.setProperty('--sky-hz', rgb(p.sh));
    RS.setProperty('--oc-0', rgb(p.o0)); RS.setProperty('--oc-1', rgb(p.o1)); RS.setProperty('--oc-2', rgb(p.o2)); RS.setProperty('--oc-3', rgb(p.o3)); RS.setProperty('--oc-4', rgb(p.o4));
    RS.setProperty('--cloud-hi', rgb(p.ch)); RS.setProperty('--cloud-lo', rgb(p.cl)); RS.setProperty('--cloud-op', p.co.toFixed(3));
    RS.setProperty('--tint', trip(p.tn)); RS.setProperty('--foam', trip(p.fm)); RS.setProperty('--glow', trip(p.gl));
    RS.setProperty('--glow-op', (p.gop * (0.35 + 0.65 * smooth(-0.35, -0.02, alt))).toFixed(3));
    if (metaTheme) metaTheme.setAttribute('content', hex(p.st));

    /* matahari */
    var u = sunU(t), sx = W * lerp(.88, .12, u), sy = hz - alt * (hz - apexY);
    var warm = 1 - smooth(0, .55, alt), sunOp = smooth(-0.32, -0.04, alt);
    RS.setProperty('--sun-c', rgb(mix(C('#fff3c2'), C('#ff7f33'), warm)));
    sunEl.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) scale(' + (1 + .4 * warm).toFixed(3) + ')';
    sunEl.style.opacity = sunOp.toFixed(3);

    /* bulan: hanya malam, tidak pernah bareng matahari terang */
    var mu = moonU(t), ma = moonAlt(mu), nightK = smooth(0.02, -0.16, alt), moonOp = nightK * smooth(-0.06, 0.1, ma);
    var mx = W * lerp(.88, .12, clamp(mu, 0, 1)), my = hz - ma * (hz - apexY - 26);
    moonEl.style.transform = 'translate3d(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px,0) scale(' + (1 + .22 * (1 - clamp(ma, 0, 1))).toFixed(3) + ')';
    moonEl.style.opacity = moonOp.toFixed(3);

    /* cahaya horizon mengikuti benda langit utama */
    RS.setProperty('--lx', lerp(sx, mx, nightK).toFixed(0) + 'px');

    /* pantulan di laut */
    var lenSun = (0.62 + 0.38 * warm) * Math.max(220, H * .52);
    gSun.style.height = lenSun.toFixed(0) + 'px';
    gSun.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,0,0)';
    var gsO = 0.95 * smooth(-0.03, 0.1, alt);
    gSun.style.opacity = gsO.toFixed(3); glintOff(gSun, gsO < 0.01);
    gSun.style.setProperty('--gc', trip(mix([255, 240, 208], [255, 160, 84], warm)));
    gMoon.style.height = Math.max(200, H * .42).toFixed(0) + 'px';
    gMoon.style.transform = 'translate3d(' + mx.toFixed(1) + 'px,0,0)';
    gMoon.style.opacity = (0.8 * moonOp).toFixed(3); glintOff(gMoon, moonOp < 0.01);

    var nk = nightK; RS.setProperty('--deep-op', (0.16 + 0.12 * clamp(alt, 0, 1) + 0.72 * nk).toFixed(3));
    /* siluet Titanic & monster: warna/cahaya mengikuti jam */
    RS.setProperty('--sil', rgb(mix([8, 40, 88], [12, 32, 76], nk)));
    RS.setProperty('--sil-h', rgb(mix(mix([52, 80, 124], [30, 40, 78], warm), [3, 9, 26], nk)));
    RS.setProperty('--rim', 'rgba(150,228,255,' + (0.26 + 0.44 * nk).toFixed(2) + ')');
    RS.setProperty('--lit-op', (0.95 * nk).toFixed(2));
    RS.setProperty('--eye-op', (0.4 + 0.6 * nk).toFixed(2));
    RS.setProperty('--abyss-op', (0.66 + 0.26 * nk).toFixed(2));
    RS.setProperty('--bird-op', (0.9 * smooth(0.12, 0.4, alt) * (1 - nk)).toFixed(2));
    var dayK = clamp(alt, 0, 1);
    rayV = 0.14 + 0.5 * dayK * (1 - nk) + 0.1 * nk; bioV = 0.35 + 0.65 * nk;
    RS.setProperty('--ray', rayV.toFixed(2));
    RS.setProperty('--bio', bioV.toFixed(2));
    RS.setProperty('--ship', rgb(mix(mix([246, 249, 253], [255, 214, 178], warm * .7), [78, 94, 140], nk)));
    RS.setProperty('--ship-sh', rgb(mix(mix([176, 192, 214], [196, 140, 120], warm * .7), [34, 44, 78], nk)));
    lifeV = 0.6 + 0.4 * (1 - nk); RS.setProperty('--life-op', lifeV.toFixed(2));
    fade();
    ST.nk = nk; ST.day = dayK;
    RS.setProperty('--mist-op', (0.14 + 0.2 * Math.max(nk, warm * smooth(-0.1, 0.1, alt) * 0.7)).toFixed(2));

    /* bintang */
    starA = smooth(-0.02, -0.22, alt);
    RS.setProperty('--star-op', starA.toFixed(3));
    if (reduce || first) drawStars(performance.now());
    syncLoop();

    if (infoEl) {
      var h = Math.floor(t), m = Math.floor((t - h) * 60);
      infoEl.textContent = (FORCE !== null ? 'Pratinjau waktu: ' : 'Langit & laut mengikuti jam perangkat Anda: ') +
        ('0' + h).slice(-2) + '.' + ('0' + m).slice(-2) + ' ' + tzLabel() + ' · ' + phaseName(t);
    }
    root.dataset.phase = phaseName(t);
    first = false;
  }

  /* ---------- scroll: laut makin dalam, langit naik pelan (parallax) ---------- */
  /* tinggi dokumen di-cache (untuk menghitung kedalaman selam 0..1) */
  var docH = 0, lastDepth = -1, lastDv = -1, lastCr = -1, curP = 0, curCr = 0, rayV = .3, bioV = .8, lifeV = 1, gAb = null, lastDocSet = -1, maxTr = 0;
  var K_PAR = 0.7;
  var elCau = abyssEl && abyssEl.querySelector('.caustic'), elShf = abyssEl && abyssEl.querySelector('.shafts'), elJel = abyssEl && abyssEl.querySelector('.jelly'), elDm = $('dmist');
  /* kabut/caustics/berkas/ubur-ubur: opasitas langsung di elemennya (BUKAN lewat variabel CSS di .abyss,
     karena mengubah variabel itu saat scroll memaksa browser menghitung ulang seluruh lapisan laut). */
  function fade() {
    var p = curP, cr = curCr;
    if (elCau) elCau.style.opacity = (rayV * .7 * (1 - p * .92) * (.04 + .96 * cr)).toFixed(3);
    if (elShf) elShf.style.opacity = (rayV * (1 - p * .9) * (.05 + .95 * cr)).toFixed(3);
    for (var ji = 0; ji < jelList.length; ji++) jelList[ji].style.opacity = ((.45 + .55 * bioV) * cr).toFixed(3);
    if (afishEl) afishEl.style.opacity = (cr * lifeV).toFixed(3);
    if (elDm) elDm.style.opacity = cr.toFixed(3);
  }
  /* variabel rentang scroll untuk animasi scroll-timeline (hanya diubah saat resize / tinggi halaman berubah jauh) */
  function setRanges() {
    if (!STL) return;
    maxTr = Math.max(0, hz + seaH - H);
    var wd = $('world'), mt = Math.max(0, maxTr), a = Math.min(hz, mt);
    if (!wd) return;
    wd.style.setProperty('--tr-max', mt.toFixed(0) + 'px');
    wd.style.setProperty('--tr-rng', Math.max(1, mt / K_PAR).toFixed(0) + 'px');
    wd.style.setProperty('--ab-from', (a / K_PAR).toFixed(0) + 'px');
    wd.style.setProperty('--ab-d', (mt - a).toFixed(0) + 'px');
    wd.style.setProperty('--bed-a', (.16 * docH).toFixed(0) + 'px');
    wd.style.setProperty('--bed-b', (.97 * docH).toFixed(0) + 'px');
    lastDocSet = docH;
  }
  function measure(force) {
    docH = Math.max(1, document.documentElement.scrollHeight - H);
    if (STL && (force || Math.abs(docH - lastDocSet) > docH * 0.01)) setRanges();
  }
  if (window.ResizeObserver) { try { new ResizeObserver(function () { measure(); }).observe(document.body); } catch (e) {} }
  addEventListener('load', function () { measure(true); });
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var lastShade = '', sct = 0, ticking = false, gSky = null, gSurf = null, gBed = null;
  function apply() {
    ticking = false;
    var y = window.pageYOffset || 0;
    maxTr = Math.max(0, hz + seaH - H);
    tr = Math.min(y * K_PAR, maxTr);
    if (!STL) {            /* fallback tanpa scroll-timeline */
      scene.style.transform = 'translate3d(0,' + (-tr).toFixed(1) + 'px,0)';
      if (abyssEl) abyssEl.style.transform = 'translate3d(0,' + Math.max(0, tr - hz).toFixed(1) + 'px,0)';
    }
    /* kedalaman selam: 0 (permukaan) .. 1 (dasar laut, bangkai Titanic) */
    if (!docH) measure(true);
    var p = clamp(y / docH, 0, 1), sb = smooth(0.16, 0.97, p);
    ST.p = p; ST.sb = sb;
    var cr = smooth(0.85, 1.9, y / H); ST.cr = cr;
    if (Math.abs(cr - lastCr) > 0.01 || Math.abs(p - lastDv) > 0.01) { lastCr = cr; lastDv = p; curCr = cr; curP = p; fade(); }
    if (!STL && seabedEl) seabedEl.style.transform = 'translate3d(0,' + ((1 - sb) * 104).toFixed(1) + '%,0)';
    if (gaugeM) {
      var d = Math.round(p * 380) * 10;
      if (d !== lastDepth) {
        lastDepth = d; gaugeM.textContent = fmt(d) + ' m' + (p > 0.965 ? ' · Dasar laut' : '');
        gaugeD.style.top = (p * 100).toFixed(1) + '%';
      }
    }
    /* hemat baterai & CPU: jeda animasi CSS yang sedang tidak terlihat */
    var abOff = cr < 0.02; if (abOff !== gAb) { gAb = abOff; root.classList.toggle('abyss-off', abOff); }
    var skyOff = tr >= hz, surfOff = tr >= hz + H * 0.66, bedOff = sb < 0.03;
    if (skyOff !== gSky) { gSky = skyOff; root.classList.toggle('sky-off', skyOff); }
    if (surfOff !== gSurf) { gSurf = surfOff; root.classList.toggle('surf-off', surfOff); }
    if (bedOff !== gBed) { gBed = bedOff; root.classList.toggle('bed-off', bedOff); }
    var sv = (Math.min(0.66, (y / (H * 1.15)) * 0.7) * (1 - 0.72 * sb)).toFixed(2); if (sv !== lastShade) { lastShade = sv; shade.style.opacity = sv; }
    syncLoop();
  }
  function onScroll() { root.classList.add('scrolling'); clearTimeout(sct); sct = setTimeout(function () { root.classList.remove('scrolling'); }, 160); if (!ticking) { ticking = true; requestAnimationFrame(apply); } }

  /* ---------- bintang jatuh ---------- */
  var shootTm = 0;
  function fire() {
    if (!shoot || !shoot.animate) return;
    var x = W * (.45 + rnd() * .5), y = hz * (.06 + rnd() * .3), dx = -(260 + rnd() * 200), ang = 18 + rnd() * 14;
    var dy = -dx * Math.tan(ang * Math.PI / 180);
    shoot.animate([
      { opacity: 0, transform: 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + (-ang) + 'deg) scaleX(.2)' },
      { opacity: 1, offset: .18 },
      { opacity: 0, transform: 'translate3d(' + (x + dx) + 'px,' + (y + dy) + 'px,0) rotate(' + (-ang) + 'deg) scaleX(1)' }
    ], { duration: 1000 + rnd() * 600, easing: 'ease-out' });
  }
  function scheduleShoot() {
    clearTimeout(shootTm);
    shootTm = setTimeout(function () {
      if (starA > 0.7 && !document.hidden && !reduce && tr < hz * .6) fire();
      scheduleShoot();
    }, 7000 + rnd() * 13000);
  }


  /* ---------- governor performa: kalau FPS nyata rendah, otomatis pakai mode ringan ---------- */
  function goLite(why) {
    if (lite) return; lite = true; root.classList.add('lite'); root.dataset.perf = why || 'auto';
    try { sessionStorage.setItem('jd-lite', '1'); } catch (e) {}
    layout(); buildWaves(); buildClouds(); buildLife(); update(); apply();
    if (ST.setLite) ST.setLite();
  }
  function watchFps() {
    if (lite || reduce) return;
    var n = 0, t0 = 0, last = 0, bad = 0, rounds = 0;
    (function f(ts) {
      if (document.hidden) { n = 0; t0 = 0; last = 0; return requestAnimationFrame(f); }
      if (last) { var d = ts - last; if (d < 250) { n++; if (d > 30) bad++; } } last = ts; if (!t0) t0 = ts;
      if (ts - t0 >= 2500) {
        var fps = n / ((ts - t0) / 1000);
        if (fps < 38 && bad / Math.max(n, 1) > 0.45) { if (++rounds >= 2) return goLite('fps'); } else rounds = 0;
        n = 0; bad = 0; t0 = ts;
        if (ts > 20000) return;       // berhenti memantau setelah 20 detik
      }
      requestAnimationFrame(f);
    })(0);
  }

  /* ---------- siklus hidup ---------- */
  var timer = 0;
  function init() {
    root.classList.add('notrans');
    layout(); buildWaves(); buildClouds(); buildLife(); update(); apply();
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('notrans'); }); });
    timer = setInterval(function () { if (!document.hidden) update(); }, SPEED ? 1000 : 30000);
    if (!reduce) scheduleShoot();
    setTimeout(watchFps, 4600);   // mulai mengukur setelah loading screen selesai
    addEventListener('scroll', onScroll, { passive: true });
    /* font & layout selesai -> hitung ulang posisi horizon sekali */
    var relay = function () { var o = hz; layout(); if (hz !== o) { update(); apply(); } };
    addEventListener('load', function () { setTimeout(relay, 400); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(relay, 200); });
    var rt = 0;
    addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (innerWidth === lastW && Math.abs(innerHeight - lastH) < lastH * 0.12) return; // abaikan bar alamat HP
        root.classList.add('notrans'); layout(); buildClouds(); buildLife(); update(); apply();
        requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('notrans'); }); });
      }, 180);
    });
    document.addEventListener('visibilitychange', function () {
      root.classList.toggle('paused', document.hidden);
      if (!document.hidden) { update(); apply(); } else syncLoop();
    });
    addEventListener('pageshow', function () { update(); });
  }

  window.LivingSky = { update: update, phase: function () { return phaseName(nowHours()); }, hours: nowHours };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
