/* CẢNH MỞ ĐẦU: hoa anh đào 3D rơi nhẹ + nút BẮT ĐẦU -> bấm thì máy quay bay dọc đường làng Tết, rẽ vào cửa hàng 9 Sạch (~3 giây),
   rồi lóe sáng chuyển sang bàn tráo ly có cọp đang chờ.
   Nối vào game.js qua shuffle.js:
     HTIntro.init({TH,S,R,cam,tgt,tiger})  dựng cảnh riêng (V) dùng chung renderer R
     HTIntro.render(dt)                    true = đã vẽ cảnh mở đầu (bỏ qua cảnh game), false = vẽ cảnh game như thường
     HTIntro.play()                        Promise, xong sau ~3 giây khi máy quay vào tới trong cửa hàng
   Hỏng chỗ nào thì bỏ qua: game vẫn chạy bình thường. Kiểm thử: HTIntro.seek(0..1), HTIntro.state(). */
(function () {
  var TH, R, V, camV, state = 'start', built = false, seekU = null, tFly0 = 0, resolveFn = null, tm = 0, fx = null, FLY = 3.1;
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
    var skipR = [-23, -11.4], skipL = [-13.6, -2.4];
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

  /* ---------------- Tách Hoa (cửa hàng xanh bên kia đường) ---------------- */
  function tachhoa() {
    var g = townhouse(8.4, 2, '#fff6e6', '#0b4fc4', 'Tách Hoa', { band: 1.5, motto: 'Một tách trà · Một chút hương hoa', it: true });
    return g;
  }

  /* ---------------- cửa hàng Bánh Sầu Riêng 9 Sạch ---------------- */
  function shelfTex() {
    return ctex(900, 330, function (x, w, h) {
      var i, j; x.fillStyle = '#fff6df'; x.fillRect(0, 0, w, h);
      var cols = [YELLOW, '#3e9b2a', ORANGE, '#fffbe8', RED];
      for (j = 0; j < 3; j++) {
        var by = 26 + j * 104; x.fillStyle = '#9b6a3a'; x.fillRect(0, by + 80, w, 14); x.fillStyle = '#7a4f28'; x.fillRect(0, by + 92, w, 4);
        for (i = 0; i < 17; i++) { var bw = 44 + (i * 7 + j * 3) % 14, bx = 8 + i * 52; x.fillStyle = cols[(i + j * 2) % cols.length]; rr(x, bx, by + 22, bw, 58, 5); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(bx + bw / 2, by + 50, 13, 0, 6.283); x.fill(); x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(bx, by + 70, bw, 10); }
      }
    });
  }
  function backTex() {
    return ctex(1000, 400, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2e9a4a'); g.addColorStop(1, '#1b6f3a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.arc(w * .8, h * .3, 220, 0, 6.283); x.fill();
      logoAt(x, 330, 195, 100); txt(x, 'Bánh Sầu Riêng', 700, 165, FONT(800, 74), '#fff', 480); txt(x, 'Sạch là chính - ngon là mười', 700, 240, FONT(700, 34), '#ffe45a', 480);
      x.fillStyle = YELLOW; x.fillRect(0, h - 40, w, 40);
    });
  }
  function signTex() {
    return ctex(1400, 330, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2fa24c'); g.addColorStop(1, '#1b6f3a'); x.fillStyle = g; rr(x, 6, 6, w - 12, h - 12, 26); x.fill();
      x.strokeStyle = '#fff3cf'; x.lineWidth = 10; rr(x, 14, 14, w - 28, h - 28, 22); x.stroke();
      logoAt(x, 190, h / 2, 118); otxt(x, 'Bánh Sầu Riêng', 800, 128, FONT(900, 134), '#fff', '#12522a', 12, 920); txt(x, 'Chi nhánh Cần Thơ', 800, 250, FONT(800, 66), '#ffe45a', 900);
    });
  }
  function bannerTex(a, b) {
    return ctex(1400, 120, function (x, w, h) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e8262c'); g.addColorStop(1, '#a8101c'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd54a'; x.fillRect(0, 0, w, 8); x.fillRect(0, h - 8, w, 8); txt(x, a, w / 2, h / 2 + 2, FONT(900, 70), '#fff3b0', w * .94); });
  }
  function store9() {
    var g = new TH.Group(), W = 9.6, D = 9, H = GH + 3.7, i;
    /* khối tầng trên + mái */
    box(g, W, H - GH, D, lam(0xf6ecd2), 0, (GH + H) / 2, -D / 2); box(g, W + .3, .5, D + .3, lam(0xdcc8a0), 0, H + .25, -D / 2);
    /* mặt tiền tầng trệt: hai trụ, kính, bệ vàng, cửa trống ở giữa */
    var pil = lam(0xf4e8c8), glass = bas(null, { color: 0xcfeef7, transparent: true, opacity: .22, depthWrite: false }), gold = lam(0xf6c21a, { emissive: 0x6a4600 });
    box(g, .5, GH, .5, pil, -W / 2 + .25, GH / 2, .1); box(g, .5, GH, .5, pil, W / 2 - .25, GH / 2, .1);
    [-1, 1].forEach(function (s) {
      var gw = W / 2 - .5 - 1.5; pln(g, gw, GH - .5 - .9, glass, s * (1.5 + gw / 2), .9 + (GH - 1.4) / 2, .05);
      box(g, gw, .9, .3, lam(YELLOW), s * (1.5 + gw / 2), .45, .1); box(g, .08, GH - 1.4, .08, gold, s * (1.5 + gw / 2), .9 + (GH - 1.4) / 2, .08);
      box(g, .14, GH - .5, .2, gold, s * 1.5, (GH - .5) / 2, .1);
    });
    pln(g, W, .5, bas(bannerTex('CHÚC MỪNG NĂM MỚI · TƯNG BỪNG KHAI XUÂN')), 0, GH + 1.5 + .3, .06).scale.set(1, 1, 1);
    pln(g, W - .2, 1.5, bas(signTex()), 0, GH + .75, .08);
    pln(g, W, .5, bas(ctex(1400, 70, function (x, w, h) { x.fillStyle = ORANGE; x.fillRect(0, 0, w, h); txt(x, 'Sạch là chính - ngon là mười', w / 2, h / 2 + 2, FONT(800, 44), '#1d5a30', w * .8); })), 0, GH - .25, .08);
    var uw = ctex(960, 160, function (x, w, h) { x.fillStyle = '#f6ecd2'; x.fillRect(0, 0, w, h); for (var k = 0; k < 4; k++) { var cx = w * (k + .5) / 4; x.fillStyle = '#fff'; rr(x, cx - 90, 14, 180, 134, 8); x.fill(); var gg = x.createLinearGradient(0, 14, 0, 148); gg.addColorStop(0, '#bfe0ee'); gg.addColorStop(1, '#7fb0c8'); x.fillStyle = gg; rr(x, cx - 78, 26, 156, 110, 6); x.fill(); x.fillStyle = 'rgba(216,38,44,.9)'; x.fillRect(cx - 78, 26, 156, 28); } });
    pln(g, W, 1.45, bas(uw), 0, GH + 2.1 + .75, .08);
    /* nội thất */
    var tile = ctex(256, 256, function (x, w, h) { x.fillStyle = '#f6e4c4'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(160,110,60,.35)'; x.lineWidth = 3; x.strokeRect(0, 0, w / 2, h / 2); x.strokeRect(w / 2, h / 2, w / 2, h / 2); x.fillStyle = '#f0d3a2'; x.fillRect(w / 2, 0, w / 2, h / 2); x.fillRect(0, h / 2, w / 2, h / 2); });
    tile.wrapS = tile.wrapT = TH.RepeatWrapping; tile.repeat.set(W / 1.6, D / 1.6);
    pln(g, W, D, bas(tile), 0, .03, -D / 2, 0, -Math.PI / 2);
    pln(g, W, D, bas(null, { color: 0xfff0d6, side: TH.DoubleSide }), 0, GH - .03, -D / 2, 0, Math.PI / 2);
    for (i = -1; i <= 1; i++) pln(g, 1.8, .5, bas(null, { color: 0xffffff, side: TH.DoubleSide }), i * 3.0, GH - .06, -D / 2 - 1, 0, Math.PI / 2);
    var sh = shelfTex(); pln(g, D, 3.3, bas(sh), -W / 2 + .02, 1.7, -D / 2, Math.PI / 2); pln(g, D, 3.3, bas(sh), W / 2 - .02, 1.7, -D / 2, -Math.PI / 2);
    pln(g, W, 3.9, bas(backTex()), 0, 1.95, -D + .02);
    /* quầy bánh + bàn trưng bày */
    box(g, 3.2, 1.0, 1.1, lam(0xfff6df), -2.4, .5, -6.9); box(g, 3.2, .06, 1.1, bas(null, { color: 0xcfeef7, transparent: true, opacity: .5 }), -2.4, 1.2, -6.9);
    var cols = [YELLOW, '#3e9b2a', ORANGE, '#fffbe8', RED];
    for (i = 0; i < 8; i++) box(g, .5, .22, .38, lam(new TH.Color(cols[i % 5])), -3.6 + (i % 4) * .8, 1.0 + .1 + Math.floor(i / 4) * .0, -6.9 + (i < 4 ? -.18 : .2));
    box(g, 1.8, .8, 1.8, lam(0xfff6df), 2.6, .4, -4.8); for (i = 0; i < 5; i++) box(g, .5, .24, .4, lam(new TH.Color(cols[i])), 2.2 + (i % 3) * .45, .9 + (i > 2 ? .24 : 0), -4.8 + (i > 2 ? .1 : 0));
    var lt = new TH.PointLight(0xffe0b0, 1.0, 15); lt.position.set(0, 3, -4.5); g.add(lt);
    return g;
  }

  /* ---------------- biển chúc, cổng làng, dây đèn ---------------- */
  function strings() {
    var zs = [4, -3.5, -10, -24, -31, -38, -46], pts;
    zs.forEach(function (z) {
      var a = new TH.Vector3(-FRONT + .3, 6.4, z), b = new TH.Vector3(FRONT - .3, 6.4, z), mid = a.clone().lerp(b, .5); mid.y -= .7;
      var cu = new TH.QuadraticBezierCurve3(a, mid.clone().setY(mid.y - .7), b);
      V.add(new TH.Mesh(new TH.TubeGeometry(cu, 16, .025, 4, false), lam(0x6a1a1a)));
      for (var i = 1; i <= 7; i++) { var p = cu.getPoint(i / 8); addLant(p.x, p.y, p.z, .7 + (i % 2) * .12); }
    });
  }
  function banner() {
    var m = bas(ctex(1400, 200, function (x, w, h) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e8262c'); g.addColorStop(1, '#a8101c'); x.fillStyle = g; rr(x, 4, 4, w - 8, h - 8, 18); x.fill(); x.strokeStyle = '#ffd54a'; x.lineWidth = 8; rr(x, 14, 14, w - 28, h - 28, 12); x.stroke(); txt(x, 'CHÚC MỪNG NĂM MỚI', w / 2, h / 2 + 4, FONT(900, 112), '#ffe45a', w * .86); }), { side: TH.DoubleSide });
    pln(V, 6.4, .92, m, 0, 5.5, -6.2);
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
    placeRow();
    var th = tachhoa(); th.position.set(-FRONT, 0, -8); th.rotation.y = Math.PI / 2; V.add(th); addLantL(th, -3.4, GH - .4, .5, .8); addLantL(th, 3.4, GH - .4, .5, .8);
    var s9 = store9(); s9.position.set(FRONT, 0, -17); s9.rotation.y = -Math.PI / 2; V.add(s9);
    addLantL(s9, -2.6, GH - .6, .9, .85); addLantL(s9, 2.6, GH - .6, .9, .85); addLantL(s9, -4.3, GH + .1, .9, .8); addLantL(s9, 4.3, GH + .1, .9, .8);
    /* mai trước và trong cửa hàng */
    [[-4.2, 1.5], [4.2, 1.5]].forEach(function (p) { var m = window.HTBlossom.make(TH, { kind: 'mai', h: 2.4, pot: true, flowers: 80, clumps: 8 }); m.position.set(p[0], .16, p[1]); s9.add(m); trees.push(m); });
    [[-3.6, -1.4], [3.6, -1.4]].forEach(function (p) { var m = window.HTBlossom.make(TH, { kind: 'mai', h: 2.6, pot: true, flowers: 60, clumps: 8 }); m.position.set(p[0], 0, p[1]); s9.add(m); });
    /* hàng anh đào hai bên đường */
    var z, side;
    for (z = 11; z > -58; z -= 5.6) for (side = -1; side <= 1; side += 2) {
      var zz = z + (side > 0 ? 0 : -2.8);
      if (side > 0 && Math.abs(zz + 17) < 4.2) continue; if (side < 0 && Math.abs(zz + 8) < 3.6) continue;
      var near = zz > -26, kind = (Math.round(zz) % 3 === 0 && !near) ? 'mai' : 'dao';
      var t = window.HTBlossom.make(TH, { kind: kind, h: rnd(5.6, 6.6), flowers: near ? 200 : 50, clumps: near ? 13 : 9 });
      t.position.set(side * (ROAD + .55), .16, zz); t.rotation.y = rnd(0, 6.28); V.add(t); trees.push(t);
    }
    /* cành hoa lớn sát máy quay (màn đầu): chỉ có tán, không thân */
    [[-1.9, 4.1, 5.0, 3.6], [2.1, 4.6, 3.6, 3.8], [.2, 5.6, 1.4, 3.4], [-3.0, 3.0, -1.5, 3.0], [3.1, 3.2, -3.5, 3.0]].forEach(function (p, i) {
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
  var curP = null, curL = null;
  function V3(a) { return new TH.Vector3(a[0], a[1], a[2]); }
  function aim(u) {
    if (!curP) {
      curP = new TH.CatmullRomCurve3([[.2, 1.55, 8.5], [-.5, 1.6, -2], [-.2, 1.6, -10.5], [2.8, 1.6, -16.0], [6.4, 1.55, -17], [8.4, 1.6, -17]].map(V3), false, 'centripetal');
      curL = new TH.CatmullRomCurve3([[.8, 2.9, -22], [3, 2.7, -17], [6, 2.6, -17], [10.5, 2.3, -17], [14, 1.9, -17], [14.8, 1.7, -17]].map(V3), false, 'centripetal');
    }
    var e = u * .7 + u * u * (3 - 2 * u) * .3, p = curP.getPoint(e), l = curL.getPoint(e), walk = u > 0 ? Math.min(1, u * 8) : 0;
    p.y += Math.sin(tm * 9) * .02 * walk; if (u <= 0) { p.x += Math.sin(tm * .45) * .22; p.y += Math.sin(tm * .6) * .06; l.x += Math.sin(tm * .35) * .6; l.y += Math.sin(tm * .5) * .12; }
    camV.position.copy(p); camV.lookAt(l);
  }
  function resize() {
    var w = innerWidth, h = innerHeight; if (w === cw && h === ch) return; cw = w; ch = h; var a = w / h;
    camV.aspect = a; camV.fov = a < .8 ? 68 : a < 1.2 ? 60 : 52; camV.updateProjectionMatrix();
  }
  function finish() {
    state = 'done'; var f = fx; if (f) { f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity .7s ease-out'; f.style.opacity = 0; setTimeout(function () { try { f.remove(); } catch (e) {} }, 900); }
    var r = resolveFn; resolveFn = null; if (r) r();
  }
  window.HTIntro = {
    init: function (o) { TH = o.TH; R = o.R; try { if (!window.HTBlossom) throw 0; build(); window.HTIntroReady = true; } catch (e) { console.warn('Cảnh mở đầu lỗi, bỏ qua', e); state = 'done'; } },
    state: function () { return state; },
    seek: function (u) { seekU = (u === null || u === undefined) ? null : u; },
    play: function () {
      if (!built || state !== 'start') return Promise.resolve();
      state = 'fly'; tFly0 = performance.now();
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
        if (fx && seekU === null) fx.style.opacity = u < .86 ? 0 : Math.min(1, (u - .86) / .12);
        R.render(V, camV);
        if (state === 'fly' && u >= 1 && seekU === null) { finish(); return false; }
        return true;
      } catch (e) { console.warn('Cảnh mở đầu lỗi khi vẽ, bỏ qua', e); state = 'done'; if (fx) fx.remove(); var r = resolveFn; resolveFn = null; if (r) r(); return false; }
    }
  };
})();
