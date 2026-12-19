/* Logo Tách Hoa thật (logo-tachhoa.js nạp trước): vẽ lên biển hiệu, vòm trong tiệm và rèm; tải xong thì vẽ lại các texture của cửa hàng. */
window.HTTachLogo = (function () {
  var im = new Image(), ok = false;
  im.onload = function () { ok = true; (window.__tl || []).forEach(function (p) { try { p(); } catch (e) {} }); };
  if (window.HTTachLogoData) im.src = window.HTTachLogoData;
  return { img: im, ok: function () { return ok; } };
})();
/* Cửa hàng 9 Sạch + Tách Hoa: nạp NGUYÊN code của tp9sach-ops/duanchuaon (ghim 1 commit) rồi đổi sang script thường cho three r128.
   Nạp lỗi thì chỉ thiếu 2 tiệm, game vẫn chạy. */
window.HTStores = { build: function (THREE) {
  var SHA = 'ea4c5a3f3c076e4149cc127107d5711833c07c0b', REPO = 'tp9sach-ops/duanchuaon';
  var out = { nine: new THREE.Group(), tachhoa: new THREE.Group(), gap: 10.5 };
  function get(p) {
    function f(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.text(); }); }
    return f('https://cdn.jsdelivr.net/gh/' + REPO + '@' + SHA + '/' + p).catch(function () { return f('https://raw.githubusercontent.com/' + REPO + '/' + SHA + '/' + p); });
  }
  function cut(s, a, b) { var i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('thiếu ' + a); return s.slice(i, j + b.length).replace(/^export /, ''); }
  function strip(s) {
    return s.replace(/^import .*$/gm, '').replace(/^export /gm, '').replace(/^const LOGO_URL = .*$/m, '')
      .replace('LOGO = new Image();', "LOGO = new Image(); LOGO.crossOrigin = 'anonymous';")
      .replace('  paint();\n  try {', '  paint(); (window.__tl = window.__tl || []).push(paint);\n  try {')
      .replace(/document\.fonts\?\.ready\?\.then\(paint\); document\.fonts\?\.load\?\.\(('[^']*')\)/, 'document.fonts.ready.then(paint); document.fonts.load($1)');
  }
  /* Tách Hoa: thay logo vẽ tay bằng LOGO THẬT (ảnh nét trắng) ở biển hiệu, vòm treo trong tiệm và rèm noren. Hụt chỗ nào thì giữ bản cũ. */
  var TACH_FN = [
    'function tachLogo(g, cx, cy, mw, mh) { var L = window.HTTachLogo; if (!L || !L.ok()) return false; var im = L.img, k = Math.min(mw / im.width, mh / im.height), W = im.width * k, H = im.height * k;',
    ' g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.shadowColor = "rgba(0,30,110,.45)"; g.shadowBlur = 12; g.shadowOffsetY = 5; g.drawImage(im, cx - W / 2, cy - H / 2, W, H); g.restore(); return true; }',
    'function tachSign(g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a49bb"); gr.addColorStop(1, "#0e5ed8"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff3cf"; g.lineWidth = 10; g.strokeRect(9, 9, w - 18, h - 18);',
    ' if (!tachLogo(g, w / 2, h / 2, w * .8, h - 64)) cupLogo(g, w / 2 - 170, 90, 340, "#fff"); }',
    'function tachArch(g, w, h) { g.fillStyle = "#2d78cf"; g.beginPath(); g.moveTo(60, 14); g.arcTo(w - 14, 14, w - 14, h - 14, 40); g.arcTo(w - 14, h - 14, 14, h - 14, 40); g.arcTo(14, h - 14, 14, 14, 40); g.arcTo(14, 14, w - 14, 14, 40); g.closePath(); g.fill(); g.strokeStyle = "#fff3cf"; g.lineWidth = 8; g.stroke();',
    ' if (!tachLogo(g, w / 2, h / 2, w - 80, h - 44)) cupLogo(g, w / 2 - 90, 30, 180, "#fff"); }'
  ].join('\n') + '\n';
  function tach(s) {
    var a = s.indexOf('const signTex'), b = s.indexOf('/** Hai dòng chữ'), c = s.indexOf('/** Biển vòm'), d = s.indexOf('/** Rèm noren');
    if (a < 0 || b < a || c < b || d < c) return s;
    return (s.slice(0, a) + TACH_FN + 'const signTex = () => liveTex(1600, 520, (g, w, h) => { tachSign(g, w, h); });\n' + s.slice(b, c) +
      'const archTex = () => liveTex(900, 300, (g, w, h) => { tachArch(g, w, h); });\n' + s.slice(d))
      .replace("cupLogo(g, 20, 210, 90, '#fff');", 'tachLogo(g, 128, 255, 160, 140);');
  }
  Promise.all(['js/util.js', 'js/scene/textures.js', 'js/world/outside.js', 'js/scene/store9sach.js', 'js/scene/tachhoa.js'].map(get)).then(function (s) {
    var code = "var TAU = Math.PI * 2, LOGO_URL = 'https://tp9sach-ops.github.io/duanchuaon/assets/logo-9sach.webp';\n" +
      'function cvs(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }\n' +
      cut(s[0], 'export function mulberry32', '\n}') + '\n' + cut(s[1], 'const tex = (canvas', '\n};') + '\n' + cut(s[1], 'export function villageTileTexture', '\n}') + '\n' +
      cut(s[2], 'export const STORE_9SACH', '\n};') + '\n' + cut(s[2], 'export const STORE_TACHHOA', '\n};') + '\n' +
      'var a = (function (S) {\n' + strip(s[3]) + '\nreturn buildStore9Sach(); })(STORE_9SACH);\n' +
      'var b = (function (S) {\n' + strip(tach(s[4])) + '\nreturn buildTachHoa(); })(STORE_TACHHOA);\nreturn [a, b];';
    new Function('THREE', code)(THREE).forEach(function (g, i) {
      g.position.set(0, 0, 0);
      g.traverse(function (m) { var mm = m.material; if (mm && mm.isMeshStandardMaterial && mm.emissive.getHex()) mm.emissiveIntensity *= .6; });
      (i ? out.tachhoa : out.nine).add(g);
    });
  }).catch(function (e) { console.warn('Không nạp được cửa hàng', e); });
  return out;
} };
/* CẢNH MỞ ĐẦU: hoa anh đào 3D rơi nhẹ + nút BẮT ĐẦU -> bấm thì máy quay bay dọc đường làng Tết, rẽ vào cửa hàng 9 Sạch (~3,3 giây),
   rồi lóe sáng chuyển sang bàn tráo ly có cọp đang chờ.
   Nối vào game.js qua shuffle.js:
     HTIntro.init({TH,S,R,cam,tgt,tiger})  dựng cảnh riêng (V) dùng chung renderer R
     HTIntro.render(dt)                    true = đã vẽ cảnh mở đầu (bỏ qua cảnh game), false = vẽ cảnh game như thường
     HTIntro.play()                        Promise, xong sau ~3,3 giây khi máy quay vào tới trong cửa hàng
     HTIntro.skip()                        (nút BỎ QUA, hiện NGAY từ lúc mở game) cắt thẳng vào bàn tráo ly, không lóe sáng; chờ cọp tải xong nếu chưa kịp.
                                           Bấm lúc chưa bấm BẮT ĐẦU (state 'start') thì play() sau đó trả về ngay, không bay.
   Hỏng chỗ nào thì bỏ qua: game vẫn chạy bình thường. Kiểm thử: HTIntro.seek(0..1), HTIntro.state(). */
(function () {
  var TH, R, V, camV, state = 'start', built = false, seekU = null, tFly0 = 0, resolveFn = null, tm = 0, fx = null, FLY = 3.3, skipBtn = null, skipping = false;
  var live = [], logoImg = null, logoOK = false, trees = [], lants = [], lantMesh = null, petals = [], cw = 0, ch = 0;
  var LOGO = 'https://tp9sach-ops.github.io/duanchuaon/assets/logo-9sach.webp';
  var GREEN = '#1b6f3a', YELLOW = '#f6c211', ORANGE = '#f2a31b', RED = '#d8262c';
  var ROAD = 3.3, FRONT = 5.8, GH = 3.9;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function FONT(w, px, it) { return (it ? 'italic ' : '') + w + ' ' + px + 'px "Be Vietnam Pro",system-ui,sans-serif'; }
  function lam(c, o) { return new TH.MeshLambertMaterial(Object.assign({ color: c }, o || {})); }
  function bas(map, o) { return new TH.MeshBasicMaterial(Object.assign({ map: map || null }, o || {})); }
  function box(g, w, h, d, m, x, y, z) { var s = new TH.Mesh(new TH.BoxGeometry(w, h, d), m); s.position.set(x, y, z); g.add(s); return s; }
  function pln(g, w, h, m, x, y, z, ry, rx) { var p = new TH.Mesh(new TH.PlaneGeometry(w, h), m); p.position.set(x, y, z); if (ry) p.rotation.y = ry; if (rx) p.rotation.x = rx; g.add(p); return p; }
  /* texture vẽ bằng canvas; vẽ lại khi font / logo tải xong */
  function ctex(w, h, fn) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); fn(x, w, h);
    var t = new TH.CanvasTexture(c); t.anisotropy = 4; live.push({ t: t, fn: fn, x: x, w: w, h: h }); return t;
  }
  function redraw() { live.forEach(function (l) { try { l.x.clearRect(0, 0, l.w, l.h); l.fn(l.x, l.w, l.h); l.t.needsUpdate = true; } catch (e) {} }); }
  function txt(x, s, px, py, font, col, maxW, al) { x.font = font; x.fillStyle = col; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillText(s, px, py, maxW); }
  function otxt(x, s, px, py, font, col, ol, lw, maxW) { x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = ol; x.lineWidth = lw; x.strokeText(s, px, py, maxW); x.fillStyle = col; x.fillText(s, px, py, maxW); }
  function rr(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
  function logoAt(x, cx, cy, r) {
    if (logoOK) { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.clip(); x.drawImage(logoImg, cx - r, cy - r, r * 2, r * 2); x.restore(); x.strokeStyle = '#fff'; x.lineWidth = r * .08; x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.stroke(); return; }
    x.fillStyle = '#3e9b2a'; x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.fill(); x.fillStyle = '#d6ee7a'; x.beginPath(); x.arc(cx, cy, r * .86, 0, 6.283); x.fill();
    txt(x, '9 SẠCH', cx, cy, FONT(900, r * .5), '#1b6f3a', r * 1.6);
  }

  /* ---------------- bầu trời, đường, vỉa hè ---------------- */
  function skyTex() { var c = document.createElement('canvas'); c.width = 8; c.height = 256; var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#f3a6bf'); g.addColorStop(.45, '#fcd0c8'); g.addColorStop(.8, '#fff0d4'); g.addColorStop(1, '#fff6e2'); x.fillStyle = g; x.fillRect(0, 0, 8, 256); return new TH.CanvasTexture(c); }
  function roadTex() {
    return ctex(256, 512, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, w, 0), i; g.addColorStop(0, '#8a7d82'); g.addColorStop(.5, '#9a8d92'); g.addColorStop(1, '#8a7d82'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#fff3c4'; for (i = 0; i < 4; i++) x.fillRect(w / 2 - 4, i * 128 + 12, 8, 60);
      x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(6, 0, 4, h); x.fillRect(w - 10, 0, 4, h);
      for (i = 0; i < 70; i++) { x.fillStyle = 'rgba(255,' + (150 + (Math.random() * 60 | 0)) + ',' + (180 + (Math.random() * 50 | 0)) + ',.75)'; x.beginPath(); x.ellipse(rnd(0, w), rnd(0, h), rnd(2, 4.5), rnd(1.5, 3), rnd(0, 3), 0, 6.283); x.fill(); }
    });
  }
  function walkTex() {
    return ctex(128, 128, function (x, w, h) { var i; x.fillStyle = '#ecd2c4'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(150,100,90,.35)'; x.lineWidth = 2; for (i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } for (i = 0; i < 18; i++) { x.fillStyle = 'rgba(255,170,195,.8)'; x.beginPath(); x.ellipse(rnd(0, w), rnd(0, h), rnd(2, 4), rnd(1.5, 2.6), rnd(0, 3), 0, 6.283); x.fill(); } });
  }
  function ground(g) {
    var z0 = 16, z1 = -66, L = z0 - z1, zm = (z0 + z1) / 2, rt = roadTex(), wt = walkTex();
    rt.wrapS = rt.wrapT = TH.RepeatWrapping; rt.repeat.set(1, L / 8); wt.wrapS = wt.wrapT = TH.RepeatWrapping; wt.repeat.set(1, L / 2.5);
    pln(g, ROAD * 2, L, bas(rt), 0, 0, zm, 0, -Math.PI / 2);
    [-1, 1].forEach(function (s) {
      var wm = bas(wt.clone()); wm.map.wrapS = wm.map.wrapT = TH.RepeatWrapping; wm.map.repeat.set(1, L / 2.5); wm.map.needsUpdate = true;
      pln(g, FRONT - ROAD, L, wm, s * (ROAD + FRONT) / 2, .16, zm, 0, -Math.PI / 2);
      box(g, .22, .16, L, lam(0xd8b8a8), s * ROAD, .08, zm);
    });
    pln(g, 160, L + 30, lam(0xf2d6c6), 0, -.02, zm, 0, -Math.PI / 2);
  }

  /* ---------------- lồng đèn (instanced) ---------------- */
  function addLant(x, y, z, s) { lants.push({ x: x, y: y, z: z, s: s || 1, p: rnd(0, 6), r: rnd(0, 3) }); }
  function addLantL(g, x, y, z, s) { g.updateMatrixWorld(true); var v = g.localToWorld(new TH.Vector3(x, y, z)); addLant(v.x, v.y, v.z, s); }
  function buildLants() {
    var n = lants.length, grp = new TH.Group();
    var red = lam(0xe0152b, { emissive: 0xc00d20 }), gold = lam(0xf6c21a, { emissive: 0x6a4600 });
    var body = new TH.InstancedMesh(new TH.SphereGeometry(.42, 14, 10), red, n), cap = new TH.InstancedMesh(new TH.CylinderGeometry(.17, .19, .09, 10), gold, n * 2),
        tas = new TH.InstancedMesh(new TH.CylinderGeometry(.02, .02, .5, 4), red, n), rope = new TH.InstancedMesh(new TH.CylinderGeometry(.012, .012, .5, 3), gold, n);
    [body, cap, tas, rope].forEach(function (m) { m.frustumCulled = false; m.instanceMatrix.setUsage(TH.DynamicDrawUsage); grp.add(m); });
    V.add(grp); lantMesh = { body: body, cap: cap, tas: tas, rope: rope };
  }
  var _b, _t, _q, _e, _s, _p;
  function updLants() {
    if (!lantMesh) return;
    lants.forEach(function (l, i) {
      _e.set(0, l.r, Math.sin(tm * 1.3 + l.p) * .08); _q.setFromEuler(_e); _s.setScalar(l.s); _p.set(l.x, l.y, l.z); _b.compose(_p, _q, _s);
      lantMesh.body.setMatrixAt(i, _t.makeTranslation(0, -.95, 0).premultiply(_b));
      lantMesh.cap.setMatrixAt(i * 2, _t.makeTranslation(0, -.95 + .38, 0).premultiply(_b)); lantMesh.cap.setMatrixAt(i * 2 + 1, _t.makeTranslation(0, -.95 - .38, 0).premultiply(_b));
      lantMesh.tas.setMatrixAt(i, _t.makeTranslation(0, -1.65, 0).premultiply(_b)); lantMesh.rope.setMatrixAt(i, _t.makeTranslation(0, -.25, 0).premultiply(_b));
    });
    ['body', 'cap', 'tas', 'rope'].forEach(function (k) { lantMesh[k].instanceMatrix.needsUpdate = true; });
  }

  /* ---------------- nhà phố ---------------- */
  var NAMES = ['TẠP HÓA', 'QUÁN CƠM', 'TIỆM VÀNG', 'HOA TẾT', 'BÁNH MỨT', 'CAFÉ XUÂN', 'TRÀ SỮA', 'NHÀ THUỐC', 'MAY ÁO DÀI'];
  var WALLS = ['#f7d9c4', '#fbe8b8', '#f4c6c6', '#d9ead3', '#f9d6e0', '#e8dcc4', '#fff0d0', '#cfe3ee'];
  var SIGNC = ['#c8102e', '#1b6f3a', '#d98a0b', '#7a2b8a', '#0f5fb8'];
  function townhouse(w, fl, wall, sc, name, o) {
    o = o || {}; var g = new TH.Group(), H = GH + fl * 3.1, K = 34, band = o.band || .95;
    box(g, w, H, 10, lam(new TH.Color(wall)), 0, H / 2, -5);
    box(g, w + .2, .5, 10.2, lam(0xd9b8a0), 0, H + .25, -5);
    var t = ctex(Math.round(w * K), Math.round(H * K), function (x, W, Hh) {
      var gr = x.createLinearGradient(0, 0, 0, Hh), i, j, gy = Hh - GH * K; gr.addColorStop(0, wall); gr.addColorStop(1, '#fff'); x.fillStyle = wall; x.fillRect(0, 0, W, Hh);
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, 0, W, Hh * .25);
      var n = Math.max(2, Math.floor(w / 2.7));
      for (j = 0; j < fl; j++) for (i = 0; i < n; i++) {
        var cx = W * (i + .5) / n, cy = gy - (j + .55) * 3.1 * K + 0;
        x.fillStyle = '#fff'; rr(x, cx - .8 * K, cy - 1.0 * K, 1.6 * K, 2.0 * K, 5); x.fill();
        var gg = x.createLinearGradient(0, cy - K, 0, cy + K); gg.addColorStop(0, '#bfe0ee'); gg.addColorStop(1, '#7fb0c8'); x.fillStyle = gg; rr(x, cx - .68 * K, cy - .88 * K, 1.36 * K, 1.76 * K, 4); x.fill();
        x.fillStyle = 'rgba(200,16,46,.85)'; x.fillRect(cx - .68 * K, cy - .88 * K, 1.36 * K, .5 * K); x.fillStyle = '#fff'; x.fillRect(cx - 2, cy - .88 * K, 4, 1.76 * K);
        x.fillStyle = '#c8102e'; x.beginPath(); x.arc(cx + .9 * K, cy - .7 * K, .14 * K, 0, 6.283); x.fill();
      }
      /* tầng trệt: tủ kính + cửa + biển */
      x.fillStyle = sc; x.fillRect(0, gy, W, band * K); x.fillStyle = '#ffd54a'; x.fillRect(0, gy + band * K - 4, W, 4); x.fillRect(0, gy, W, 4);
      if (o.motto) { otxt(x, name, W / 2, gy + band * K * .42, FONT(800, band * K * .5, o.it), '#fff', 'rgba(0,0,0,.25)', 4, W * .86); txt(x, o.motto, W / 2, gy + band * K * .8, FONT(600, band * K * .2, true), '#e6f2ff', W * .9); }
      else txt(x, name, W / 2, gy + band * K * .52, FONT(800, band * K * .52), '#fff7c2', W * .88);
      var gh2 = Hh - (gy + band * K);
      x.fillStyle = '#243b46'; x.fillRect(.4 * K, gy + band * K + .15 * K, W - .8 * K, gh2 - .15 * K);
      var gl = x.createLinearGradient(0, gy, 0, Hh); gl.addColorStop(0, '#ffe9b0'); gl.addColorStop(1, '#ffb866'); x.fillStyle = gl; x.fillRect(.55 * K, gy + band * K + .3 * K, W - 1.1 * K, gh2 - .45 * K);
      for (i = 0; i < 6; i++) { x.fillStyle = ['#e8262c', '#f6c211', '#3e9b2a', '#f2a31b'][i % 4]; x.fillRect(.8 * K + i * (W - 1.6 * K) / 6, Hh - 1.3 * K, (W - 1.6 * K) / 6 - 8, 1.1 * K); }
      x.fillStyle = '#7a1c1c'; x.fillRect(W / 2 - 1.0 * K, gy + band * K + .15 * K, 2.0 * K, gh2 - .15 * K); x.fillStyle = '#ffe2a0'; x.fillRect(W / 2 - .85 * K, gy + band * K + .3 * K, 1.7 * K, gh2 - .3 * K);
      x.fillStyle = '#ffd54a'; x.fillRect(W / 2 - 1.0 * K, gy + band * K + .1 * K, 2.0 * K, 5);
    });
    pln(g, w, H, bas(t), 0, H / 2, .02);
    return g;
  }
  function placeRow() {
    var skipR = [SZ - 6, TZ2 + 4.6], skipL = [SZ - 8, SZ + 11];
    [-1, 1].forEach(function (s) {
      var cur = 14, k = 0, skip = s > 0 ? skipR : skipL;
      while (cur > -58) {
        var w = rnd(5.4, 8), zc = cur - w / 2;
        if (zc + w / 2 > skip[0] && zc - w / 2 < skip[1]) { cur = skip[0]; continue; }
        var fl = 2 + (k % 3 === 1 ? 1 : 0) + (Math.random() < .3 ? 1 : 0), gI = (k + (s > 0 ? 0 : 3)) % WALLS.length;
        var b = townhouse(w, fl, WALLS[gI], SIGNC[(k + (s > 0 ? 1 : 0)) % SIGNC.length], NAMES[(k * 2 + (s > 0 ? 0 : 5)) % NAMES.length]);
        b.position.set(s * FRONT, 0, zc); b.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; V.add(b);
        addLantL(b, -w / 2 + .6, GH - .4, .5, .75); addLantL(b, w / 2 - .6, GH - .4, .5, .75);
        cur -= w; k++;
      }
    });
  }

  /* ---------------- Cửa hàng 9 Sạch + Tách Hoa (dựng bằng stores.js, lấy từ duanchuaon) ---------------- */
  var SX = 9.3, SZ = -22, TZ2 = SZ + 10.5;   /* mặt tiền lùi vào để có sân gạch và đồ trước cửa như bản gốc */
  function stores() {
    var st = window.HTStores.build(TH); TZ2 = SZ + st.gap;
    st.nine.position.set(SX, .13, SZ); st.tachhoa.position.set(SX, .13, TZ2);
    V.add(st.nine); V.add(st.tachhoa);
    var lt = new TH.PointLight(0xffe0b0, .7, 14); lt.position.set(SX + 4.5, 3, SZ); V.add(lt);
  }

  /* ---------------- biển chúc, cổng làng, dây đèn ---------------- */
  function strings() {
    var zs = [4, -3.5, -40, -46], pts;
    zs.forEach(function (z) {
      var a = new TH.Vector3(-FRONT + .3, 6.4, z), b = new TH.Vector3(FRONT - .3, 6.4, z), mid = a.clone().lerp(b, .5); mid.y -= .7;
      var cu = new TH.QuadraticBezierCurve3(a, mid.clone().setY(mid.y - .7), b);
      V.add(new TH.Mesh(new TH.TubeGeometry(cu, 16, .025, 4, false), lam(0x6a1a1a)));
      for (var i = 1; i <= 7; i++) { var p = cu.getPoint(i / 8); addLant(p.x, p.y, p.z, .7 + (i % 2) * .12); }
    });
  }
  function banner() {
    var m = bas(ctex(1400, 200, function (x, w, h) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e8262c'); g.addColorStop(1, '#a8101c'); x.fillStyle = g; rr(x, 4, 4, w - 8, h - 8, 18); x.fill(); x.strokeStyle = '#ffd54a'; x.lineWidth = 8; rr(x, 14, 14, w - 28, h - 28, 12); x.stroke(); txt(x, 'CHÚC MỪNG NĂM MỚI', w / 2, h / 2 + 4, FONT(900, 112), '#ffe45a', w * .86); }), { side: TH.DoubleSide });
    pln(V, 6.4, .92, m, 0, 5.5, -40);
  }
  function gate() {
    var g = new TH.Group(), red = lam(0xc8102e, { emissive: 0x4a0008 }), gold = lam(0xf6c21a, { emissive: 0x6a4600 });
    [-4.4, 4.4].forEach(function (x) { box(g, .7, 7, .7, red, x, 3.5, 0); box(g, 1.0, .3, 1.0, gold, x, .15, 0); box(g, 1.0, .3, 1.0, gold, x, 7, 0); });
    box(g, 10.4, .8, .8, red, 0, 6.6, 0); box(g, 11.2, .22, 1.2, gold, 0, 7.15, 0);
    var sg = new TH.Mesh(new TH.CylinderGeometry(.01, 5.8, 1.3, 4, 1), lam(0xe8a317)); sg.rotation.y = Math.PI / 4; sg.scale.set(1, 1, .22); sg.position.y = 7.9; g.add(sg);
    pln(g, 6.2, .8, bas(ctex(1000, 130, function (x, w, h) { x.fillStyle = '#a8101c'; x.fillRect(0, 0, w, h); txt(x, 'XUÂN 9 SẠCH', w / 2, h / 2 + 3, FONT(900, 86), '#ffe45a', w * .9); })), 0, 6.62, .42);
    g.position.set(0, 0, -60); V.add(g);
  }

  /* ---------------- cánh hoa rơi ---------------- */
  function petalTex() {
    var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 38, 2, 32, 34, 26); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffc0d4'); x.fillStyle = g;
    x.beginPath(); x.moveTo(32, 6); x.bezierCurveTo(60, 14, 58, 50, 32, 58); x.bezierCurveTo(6, 50, 4, 14, 32, 6); x.fill(); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.moveTo(26, 6); x.lineTo(32, 16); x.lineTo(38, 6); x.fill();
    return new TH.CanvasTexture(c);
  }
  function makePetals(N, size, near) {
    var pos = new Float32Array(N * 3), col = new Float32Array(N * 3), ph = [], i, c = new TH.Color(), cs = [0xffb3cb, 0xffc9dc, 0xff9dbb, 0xffd0de, 0xffa9c4];
    for (i = 0; i < N; i++) { pos[i * 3] = rnd(-10, 10); pos[i * 3 + 1] = rnd(.2, 9); pos[i * 3 + 2] = rnd(-34, 6); c.setHex(cs[i % cs.length]); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; ph.push({ p: rnd(0, 6), v: rnd(.35, .9), w: rnd(.3, .9) }); }
    var geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.BufferAttribute(pos, 3)); geo.setAttribute('color', new TH.BufferAttribute(col, 3));
    var pts = new TH.Points(geo, new TH.PointsMaterial({ size: size, map: petalTex(), vertexColors: true, transparent: true, depthWrite: false, alphaTest: .03, sizeAttenuation: true }));
    pts.frustumCulled = false; V.add(pts); petals.push({ pts: pts, ph: ph, N: N, near: near });
  }
  function updPetals(dt) {
    var cx = camV.position.x, cz = camV.position.z;
    petals.forEach(function (P) {
      var a = P.pts.geometry.attributes.position.array, i, q, sw = P.near ? 3.2 : 5.5;
      for (i = 0; i < P.N; i++) {
        q = P.ph[i]; a[i * 3 + 1] -= q.v * dt * (P.near ? 1.1 : 1); a[i * 3] += Math.sin(tm * q.w + q.p) * .5 * dt + .12 * dt; a[i * 3 + 2] += Math.cos(tm * q.w * .8 + q.p) * .3 * dt;
        if (a[i * 3 + 1] < .1) a[i * 3 + 1] = P.near ? rnd(3.5, 6) : rnd(7, 9.5);
        var dx = a[i * 3] - cx; if (dx > 10) a[i * 3] -= 20; else if (dx < -10) a[i * 3] += 20;
        var dz = a[i * 3 + 2] - cz; if (P.near) { if (dz > 1) a[i * 3 + 2] -= 8; else if (dz < -7) a[i * 3 + 2] += 8; } else { if (dz > 7) a[i * 3 + 2] -= 42; else if (dz < -35) a[i * 3 + 2] += 42; }
      }
      P.pts.geometry.attributes.position.needsUpdate = true;
    });
  }

  /* ---------------- dựng cảnh ---------------- */
  function build() {
    _b = new TH.Matrix4(); _t = new TH.Matrix4(); _q = new TH.Quaternion(); _e = new TH.Euler(); _s = new TH.Vector3(); _p = new TH.Vector3();
    V = new TH.Scene(); V.background = skyTex(); V.fog = new TH.Fog(0xffe9d6, 24, 74);
    camV = new TH.PerspectiveCamera(62, 1, .1, 200);
    V.add(new TH.HemisphereLight(0xfff4ee, 0xe3a894, 1.55)); var sun = new TH.DirectionalLight(0xfff0dc, 1.0); sun.position.set(-6, 14, 10); V.add(sun);
    ground(V);
    stores();
    placeRow();
    /* hàng anh đào hai bên đường */
    var z, side;
    for (z = 11; z > -58; z -= 5.6) for (side = -1; side <= 1; side += 2) {
      var zz = z + (side > 0 ? 0 : -2.8);
      if (side > 0 && zz > SZ - 6 && zz < TZ2 + 7) continue; if (side < 0 && zz > SZ - 9 && zz < SZ + 14) continue;
      var near = zz > -26, kind = (Math.round(zz) % 3 === 0 && !near) ? 'mai' : 'dao';
      var t = window.HTBlossom.make(TH, { kind: kind, h: rnd(5.6, 6.6), flowers: near ? 200 : 50, clumps: near ? 13 : 9 });
      t.position.set(side * (ROAD + .55), .16, zz); t.rotation.y = rnd(0, 6.28); V.add(t); trees.push(t);
    }
    /* cành hoa lớn sát máy quay (màn đầu): chỉ có tán, không thân */
    [[-1.9, 4.1, 5.0, 3.6], [2.1, 4.6, 3.6, 3.8], [.2, 5.6, 1.4, 3.4], [-3.0, 3.0, -1.5, 3.0]].forEach(function (p, i) {
      var c = window.HTBlossom.make(TH, { kind: 'dao', h: p[3], crownOnly: true, flowers: 160, clumps: 11 }); c.position.set(p[0], p[1], p[2]); V.add(c); trees.push(c);
    });
    strings(); banner(); gate(); buildLants(); makePetals(380, .26, false); makePetals(34, .62, true);
    /* lớp phủ lóe sáng khi chuyển vào game */
    fx = document.createElement('div'); fx.style.cssText = 'position:fixed;inset:0;z-index:9;background:#fff4dc;opacity:0;pointer-events:none'; document.body.appendChild(fx);
    /* logo thật của 9 Sạch (nếu tải được) */
    try { logoImg = new Image(); logoImg.crossOrigin = 'anonymous'; logoImg.onload = function () { logoOK = true; redraw(); }; logoImg.src = LOGO; } catch (e) {}
    if (document.fonts && document.fonts.load) { Promise.all([document.fonts.load('800 40px "Be Vietnam Pro"'), document.fonts.load('900 40px "Be Vietnam Pro"')]).then(function () { redraw(); }, function () {}); }
    updLants(); built = true;
  }

  /* ---------------- máy quay ---------------- */
  var curP = null, curL = null, curW = false;
  function V3(a) { return new TH.Vector3(a[0], a[1], a[2]); }
  function aim(u) {
    if (!curP || curW !== (camV.aspect > 1.1)) {
      curW = camV.aspect > 1.1; var wx = curW ? -1.6 : 0, wz = curW ? 2.8 : 0;   /* màn ngang: lùi ra và nhìn lệch phải để thấy cả Tách Hoa */
      curP = new TH.CatmullRomCurve3([[.2, 1.55, 8.5], [-1.4, 2.2, -8], [-4.6 + wx, 3.0, SZ + 3.5 + wz / 2], [-1.0, 2.6, SZ + 1], [7.4, 1.7, SZ], [12.6, 1.6, SZ]].map(V3), false, 'centripetal');
      curL = new TH.CatmullRomCurve3([[.8, 2.9, -22], [6, 3.4, SZ + 3], [SX, 5.0, SZ + 2.2 + wz], [SX, 4.2, SZ + wz / 3], [SX + 7, 2.0, SZ], [SX + 9, 1.7, SZ]].map(V3), false, 'centripetal');
    }
    /* chậm lúc đầu, êm lúc cuối (smootherstep trộn với đường thẳng) để máy quay không giật khi vào cửa hàng */
    var e = u * .2 + u * u * u * (u * (u * 6 - 15) + 10) * .8, p = curP.getPoint(e), l = curL.getPoint(e), walk = u > 0 ? Math.min(1, u * 8) * (1 - Math.max(0, (u - .85) / .15)) : 0;
    p.y += Math.sin(tm * 9) * .02 * walk; if (u <= 0) { p.x += Math.sin(tm * .45) * .22; p.y += Math.sin(tm * .6) * .06; l.x += Math.sin(tm * .35) * .6; l.y += Math.sin(tm * .5) * .12; }
    camV.position.copy(p); camV.lookAt(l);
  }
  function resize() {
    var w = innerWidth, h = innerHeight; if (w === cw && h === ch) return; cw = w; ch = h; var a = w / h;
    camV.aspect = a; camV.fov = a < .8 ? 68 : a < 1.2 ? 60 : 52; camV.updateProjectionMatrix();
  }
  /* nút BỎ QUA: hiện NGAY từ lúc mở game (cảnh hoa anh đào) và suốt lúc máy quay bay; bấm thì cắt thẳng vào bàn tráo ly */
  function removeSkip() { if (skipBtn) { try { skipBtn.remove(); } catch (e) {} skipBtn = null; } }
  function addSkip() {
    if (skipBtn || !document.body) return;
    var b = document.createElement('button'); b.type = 'button'; b.textContent = 'BỎ QUA \u00bb'; b.setAttribute('aria-label', 'Bỏ qua cảnh mở đầu');
    b.style.cssText = 'position:fixed;right:calc(14px + env(safe-area-inset-right));bottom:calc(18px + env(safe-area-inset-bottom));z-index:60;padding:10px 20px;border:2px solid rgba(255,255,255,.85);border-radius:999px;background:rgba(122,10,28,.72);color:#fff7d6;font:800 15px "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:.06em;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation';
    b.addEventListener('click', function (e) { e.stopPropagation(); skip(); });
    document.body.appendChild(b); skipBtn = b;
  }
  function skip() {
    if ((state !== 'fly' && state !== 'start') || skipping) return; skipping = true; removeSkip();
    function cut() {
      if (state === 'done') return; state = 'done';
      if (fx) { try { fx.remove(); } catch (e) {} fx = null; }
      var r = resolveFn; resolveFn = null; if (r) r();
    }
    var g = window.__gameReady; if (g && g.then) g.then(cut, cut); else cut();   /* cọp chưa tải xong thì chờ, kẻo thấy bàn trống */
  }
  function finish() {
    state = 'done'; removeSkip(); var f = fx; if (f) { f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity 1s ease-out'; f.style.opacity = 0; setTimeout(function () { try { f.remove(); } catch (e) {} }, 1200); }
    var r = resolveFn; resolveFn = null; if (r) r();
  }
  /* biên dịch sẵn shader của cảnh game khi cọp đã tải xong (lúc khách còn đứng ở màn đầu) để lúc chuyển cảnh không bị khựng */
  function pre(o) {
    (function w() {
      if (window.__gameReady) window.__gameReady.then(function () { setTimeout(function () { try { R.compile(o.S, o.cam); if (o.S.userData && o.S.userData.top) R.compile(o.S.userData.top, o.cam); } catch (e) {} }, 300); });
      else setTimeout(w, 200);
    })();
  }
  window.HTIntro = {
    init: function (o) { TH = o.TH; R = o.R; try { if (!window.HTBlossom) throw 0; build(); window.HTIntroReady = true; pre(o); addSkip(); } catch (e) { console.warn('Cảnh mở đầu lỗi, bỏ qua', e); state = 'done'; } },
    state: function () { return state; },
    seek: function (u) { seekU = (u === null || u === undefined) ? null : u; },
    skip: skip,
    play: function () {
      if (!built || state !== 'start' || skipping) return Promise.resolve();
      state = 'fly'; tFly0 = performance.now(); addSkip();
      return new Promise(function (ok) { resolveFn = ok; });
    },
    render: function (dt) {
      if (!built || state === 'done') return false;
      try {
        tm += dt; resize();
        var u = 0;
        if (seekU !== null) u = seekU; else if (state === 'fly') u = Math.min(1, (performance.now() - tFly0) / 1000 / FLY);
        aim(u); updPetals(dt); updLants();
        trees.forEach(function (t, i) { t.rotation.z = Math.sin(tm * .8 + i * 1.7) * .012; t.rotation.x = Math.cos(tm * .6 + i) * .008; });
        if (fx && seekU === null) { var fu = Math.max(0, Math.min(1, (u - .74) / .26)); fx.style.opacity = fu * fu * (3 - 2 * fu); }
        R.render(V, camV);
        if (state === 'fly' && u >= 1 && seekU === null) { finish(); return false; }
        return true;
      } catch (e) { console.warn('Cảnh mở đầu lỗi khi vẽ, bỏ qua', e); state = 'done'; removeSkip(); if (fx) fx.remove(); var r = resolveFn; resolveFn = null; if (r) r(); return false; }
    }
  };
})();
