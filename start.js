/* Vào trang thấy ngay nút BẮT ĐẦU. Nạp TRƯỚC game.js.
   Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên, nên ghi lại nhạc + AudioContext của game rồi bật khi khách chạm. */
(function () {
  var auds = window.__auds = [], ctxs = [], EV = ['pointerup', 'touchend', 'click', 'keydown'];
  var A = window.Audio;
  window.Audio = function () { var a = new A(); auds.push(a); return a; };
  ['AudioContext', 'webkitAudioContext'].forEach(function (k) {
    var C = window[k]; if (!C) return;
    window[k] = function () { var c = new C(); ctxs.push(c); return c; };
  });
  /* nhạc đầu game bỏ qua 0,5 giây đầu (cả khi nhạc lặp lại) */
  function skip(a) {
    try { if (a.currentTime < .5) a.currentTime = .5; } catch (e) {}
    if (a._sk) return; a._sk = 1; var last = 0;
    a.addEventListener('loadedmetadata', function () { try { if (a.currentTime < .5) a.currentTime = .5; } catch (e) {} });
    a.addEventListener('timeupdate', function () { if (last > 2 && a.currentTime < .4) { try { a.currentTime = .5; } catch (e) {} } last = a.currentTime; });
  }
  function off() { EV.forEach(function (e) { document.removeEventListener(e, unlock, true); }); }
  function unlock() {
    ctxs.forEach(function (c) { if (c.state === 'suspended' && c.resume) c.resume(); });
    var bgm = auds[0]; if (!bgm) return;
    if (!bgm.paused) { off(); return; }
    skip(bgm); var p = bgm.play(); if (p && p.then) p.then(off, function () {});
  }
  EV.forEach(function (e) { document.addEventListener(e, unlock, true); });
  document.addEventListener('DOMContentLoaded', function () { var g = document.getElementById('gate'); if (g) g.click(); });
})();

/* Sửa 15/12: tay cọp luôn thấy khi tráo + cây anh đào hoành tráng hơn. Chạy sau khi các file khác nạp xong. */
window.__T = { lean: .4, dz: .1 };
/* Vá thêm game.js TRƯỚC khi shuffle.js vá: tải nhanh (không chờ máy chủ), nhạc nạp sau, quà to hiện BÊN NGOÀI nắp, nắp bay lên-lùi ra sau rồi choàng lại che ly. */
(function () {
  var F = window.fetch, X = [
    /* nút bắt đầu bấm được ngay; cọp + cấu hình nạp song song, game chờ __gameReady khi cần */
    ['Promise.all([tigerP, loadCfg()])', 'window.__gameReady = Promise.all([tigerP, Promise.race([loadCfg(), new Promise(function (r) { setTimeout(r, 1200); })])])'],
    ['go.disabled = true; go.textContent = \'Đang tải cọp…\';', 'go.disabled = false; go.textContent = \'BẮT ĐẦU CHƠI\';'],
    /* cấu hình lưu sẵn trên máy: lần sau vào là có quà + ảnh ngay, máy chủ trả lời sau thì cập nhật */
    ['function loadCfg() { return API.call(\'cfg\').then(function (c) { cfg = c; cfgOk = true;',
     'function loadCfg() { try { var cc = JSON.parse(localStorage.getItem(\'htl_cfgc\') || \'null\'); if (cc && cc.prizes && cc.prizes.length === 5) { cfg = cc; cfgOk = true; } } catch (e) {} return API.call(\'cfg\').then(function (c) { cfg = c; cfgOk = true; try { localStorage.setItem(\'htl_cfgc\', JSON.stringify(c)); } catch (e) {}'],
    ['R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));', 'R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));'],
    /* nhạc: thử file trong repo trước (khỏi 404 sang luutru), nhạc tráo không tải cho tới khi cần */
    ['function set() { a.src = C.ROOTS[i] + rel; }', 'function set() { a.src = (i ? C.ROOTS[i - 1] : \'\') + rel; }'],
    ['a.preload = \'auto\';', 'a.preload = \'none\';'],
    /* nắp: nhấc lên, lùi ra sau và nghiêng; đóng lại thì tự choàng qua che ly */
    ['s.lift.position.y = .06 + s.lv * 2.1 + Math.max(0, bob); s.lift.rotation.y = s.lv * .7;',
     's.lift.position.set(0, .06 + s.lv * 3.4 + Math.max(0, bob), -s.lv * 1.0); s.lift.rotation.set(-s.lv * .6, s.lv * .7, 0);'],
    /* quà: to, nổi trên dĩa phía trên nắp, so le cao thấp, vẽ đè lên mọi thứ; món trúng to nhất */
    ['var o = clamp((s.lv - .25) / .3, 0, 1); s.sprite.material.opacity = o * s.dim; s.sprite.visible = o > .01;',
     'var o = clamp((s.lv - .1) / .55, 0, 1), e = o * o * (3 - 2 * o), sp = s.sprite, rv = phase === \'reveal\', win = rv && s === chosenSlot, ts = win ? 6.4 : rv ? 3.3 : 3.5, yb = win ? 3.2 : rv ? 1.5 : 1.6; sp.material.depthTest = false; sp.renderOrder = win ? 30 : 20 + 2 - Math.abs(s.idx - 2); sp.material.opacity = e * s.dim; sp.visible = e > .01; sp.scale.x = ts * (.3 + .7 * e); sp.scale.y = sp.scale.x; sp.position.set(0, yb * (.25 + .75 * e), .4);']
  ];
  window.fetch = function (u) {
    var p = F.apply(this, arguments); if (!/game\.js/.test(String(u && u.url || u))) return p;
    return p.then(function (r) { return r.text().then(function (t) { X.forEach(function (q) { t = t.split(q[0]).join(q[1]); }); return new Response(t, { status: r.status, headers: r.headers }); }); });
  };
  /* nhạc nạp sau khi cọp đã sẵn sàng, tránh tranh băng thông với cọp */
  (function w() { if (window.__gameReady) window.__gameReady.then(function () { (window.__auds || []).forEach(function (a) { if (a.paused && !a.currentTime) { a.preload = 'auto'; try { a.load(); } catch (e) {} } }); }); else setTimeout(w, 150); })();
})();
addEventListener('DOMContentLoaded', function () {
  var TH = window.THREE, tg = null, U = { only: { value: 0 }, a: { value: new TH.Vector3() }, b: { value: new TH.Vector3() } }, hl, hr;
  function find(S) { /* tìm lưới có xương của cọp, vá shader để lượt vẽ thêm chỉ giữ vùng quanh bàn tay */
    S.traverse(function (o) {
      if (!o.isSkinnedMesh) return;
      var I = window.TigerRig.IDX; tg = o; hl = o.skeleton.bones[I['hand.L']]; hr = o.skeleton.bones[I['hand.R']];
      [].concat(o.material).forEach(function (m) {
        if (m.userData.paw) return; m.userData.paw = 1; var old = m.onBeforeCompile, key = m.uuid;
        m.onBeforeCompile = function (sh, r) {
          if (old) old.call(m, sh, r); sh.uniforms.uOnly = U.only; sh.uniforms.uA = U.a; sh.uniforms.uB = U.b;
          sh.vertexShader = 'varying vec3 vHW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvHW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
          sh.fragmentShader = 'varying vec3 vHW; uniform float uOnly; uniform vec3 uA, uB;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\nif (uOnly > .5 && distance(vHW, uA) > .46 && distance(vHW, uB) > .46) discard;');
        };
        m.customProgramCacheKey = function () { return 'paw' + key; }; m.needsUpdate = true;
      });
    });
  }
  var top = window.HTTopRender;
  if (top) window.HTTopRender = function (R, S, cam) {
    top(R, S, cam);
    if (!tg) find(S); if (!tg || !hl || !hr) return;
    hl.localToWorld(U.a.value.set(-.105, 0, 0)); hr.localToWorld(U.b.value.set(.105, 0, 0));
    var hid = [], bg = S.background;
    S.traverse(function (o) { if ((o.isMesh || o.isSprite || o.isPoints || o.isLine) && !o.isSkinnedMesh && o.visible) { o.visible = false; hid.push(o); } });
    S.background = null; U.only.value = 1; R.autoClear = false; R.clearDepth(); R.render(S, cam);
    R.autoClear = true; U.only.value = 0; S.background = bg; hid.forEach(function (o) { o.visible = true; });
  };
  var tet = window.HTTet, init = tet && tet.init;
  if (init) tet.init = function (o) {
    init.apply(tet, arguments); var S = o.S;
    if (window.HTSakura) [[-2.7, -6, 7.4, 1.2], [2.7, -6, 7.4, 5.1], [0, -7.8, 10.4, 2.6]].forEach(function (p) {
      var t = window.HTSakura.make(TH, p[2]); t.position.set(p[0], -1.4, p[1]); t.rotation.y = p[3]; S.add(t);
    });
    /* lì xì và đèn vàng treo trên tán */
    var lg = new TH.PlaneGeometry(.26, .4), lm = new TH.MeshBasicMaterial({ color: 0xd9142c, side: TH.DoubleSide, toneMapped: false }),
      og = new TH.SphereGeometry(.09, 10, 8), om = new TH.MeshBasicMaterial({ color: 0xffd54a, toneMapped: false });
    for (var n = 0; n < 46; n++) { var d = new TH.Mesh(n % 2 ? og : lg, n % 2 ? om : lm); d.position.set((n * 2.37) % 9 - 4.5, 2.2 + (n * 1.13) % 2.8, -4.5 - (n % 5) * .12); d.rotation.z = Math.sin(n) * .35; S.add(d); }
  };
  /* chậu đỏ viền vàng cho từng cây đào + cánh hoa đào rơi */
  var tet2 = window.HTTet, init2 = tet2 && tet2.init, fr = tet2 && tet2.frame, rain = [], RR = null, qn = 0, qs = 0;
  function qual(dt) { if (!RR || qn > 200) return; qs += dt; qn++; if (qn === 80 || qn === 160) { if (qs / qn > .032) { var pr = RR.getPixelRatio(); if (pr > 1) RR.setPixelRatio(1); else if (pr > .76) RR.setPixelRatio(.75); RR.setSize(innerWidth, innerHeight, false); } qs = 0; } }
  function petal() {
    var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 38, 2, 32, 34, 26);
    g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffb3cc'); x.fillStyle = g; x.beginPath(); x.moveTo(32, 6); x.bezierCurveTo(60, 14, 58, 50, 32, 58); x.bezierCurveTo(6, 50, 4, 14, 32, 6); x.fill();
    return new TH.CanvasTexture(c);
  }
  function drift(n, size, sp, S) {
    var pos = new Float32Array(n * 3), v = [], geo = new TH.BufferGeometry(), tx = petal(), i;
    for (i = 0; i < n; i++) { pos[i * 3] = Math.random() * 18 - 9; pos[i * 3 + 1] = Math.random() * 10.5 - 1.4; pos[i * 3 + 2] = Math.random() * 11 - 8; v.push([sp * (.6 + Math.random() * .8), Math.random() * 6.28]); }
    geo.setAttribute('position', new TH.BufferAttribute(pos, 3));
    var pts = new TH.Points(geo, new TH.PointsMaterial({ map: tx, size: size, transparent: true, depthWrite: false, toneMapped: false, color: 0xffd6e4 })); pts.frustumCulled = false; S.add(pts);
    rain.push(function (dt, tm) {
      for (var k = 0; k < n; k++) {
        pos[k * 3 + 1] -= v[k][0] * dt; pos[k * 3] += (Math.sin(tm * 1.2 + v[k][1]) * .5 + .15) * dt;
        if (pos[k * 3 + 1] < -1.4) { pos[k * 3 + 1] = 9.2; pos[k * 3] = Math.random() * 18 - 9; }
      }
      geo.attributes.position.needsUpdate = true;
    });
  }
  if (init2) tet2.init = function (o) {
    init2.apply(tet2, arguments); RR = o.R; var S = o.S;
    var HD = window.HTDeco;
    [[0, -5.4, 8.2], [.2, -5.7, 7.6], [-5.6, -6.2, 6.2], [5.6, -6.2, 6.2], [-2.7, -6, 7.4], [2.7, -6, 7.4], [0, -7.8, 10.4]].forEach(function (p) {
      var r = p[2] * .12, g = HD && HD.pot ? HD.pot(r) : null; if (!g) return;
      g.position.set(p[0], -1.4, p[1]); S.add(g);
      /* hạ cây xuống đất trong chậu: nâng gốc cây lên bằng mặt đất của chậu */
      S.children.forEach(function (c) { if (c !== g && c.isGroup && Math.abs(c.position.x - p[0]) < .01 && Math.abs(c.position.z - p[1]) < .01 && Math.abs(c.position.y + 1.4) < .01) c.position.y += g.userData.top * .9; });
    });
    drift(90, .5, 1.1, S); drift(70, .32, .8, S);
  };
  if (fr) tet2.frame = function (dt, tm) { fr.apply(tet2, arguments); qual(dt); rain.forEach(function (f) { f(dt, tm || 0); }); };
});
