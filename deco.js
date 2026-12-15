/* TRANG TRÍ TẾT 3D: chậu hoa lớn có hoa văn (HTDeco.pot), câu đối, dây pháo, dây đèn lồng + đèn nháy, chậu quất.
   tet3d.js gọi HTDeco.init(TH,S) rồi HTDeco.build() và HTDeco.frame(dt,tm). Hỏng chỗ nào thì bỏ qua chỗ đó, game vẫn chạy. */
(function () {
  var TH, S, sway = [], bulbs = [], tex = {}, gold = null, red = null;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function M(o) { return new TH.MeshStandardMaterial(o); }
  function mats() {
    if (gold) return;
    gold = M({ color: 0xf6c21a, metalness: .7, roughness: .3, emissive: 0x5a3a00, emissiveIntensity: .6 });
    red = M({ color: 0xd9142c, roughness: .4, emissive: 0x8a0614, emissiveIntensity: .6 });
  }
  /* hoa văn chậu: nền đỏ, dải vàng trên dưới, 8 huy hiệu hoa sen, sóng vàng */
  function potTex() {
    var W = 1024, H = 256, c = cv(W, H), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, H), i, k, j;
    g.addColorStop(0, '#e0182e'); g.addColorStop(1, '#a50c20'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#f6c21a'; x.fillRect(0, 0, W, 16); x.fillRect(0, H - 16, W, 16);
    x.strokeStyle = '#ffd84a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 28); x.lineTo(W, 28); x.moveTo(0, H - 28); x.lineTo(W, H - 28); x.stroke();
    for (j = 0; j < 32; j++) { x.beginPath(); x.arc(j * 32 + 16, 202, 16, 0, Math.PI); x.stroke(); }
    for (i = 0; i < 8; i++) {
      var cx = i * 128 + 64, cy = 118;
      x.fillStyle = '#f6c21a'; x.beginPath(); x.arc(cx, cy, 58, 0, 6.283); x.fill();
      x.fillStyle = '#b80d24'; x.beginPath(); x.arc(cx, cy, 50, 0, 6.283); x.fill();
      x.fillStyle = '#ffd84a';
      for (k = 0; k < 8; k++) { x.save(); x.translate(cx, cy); x.rotate(k * Math.PI / 4); x.beginPath(); x.ellipse(0, -26, 9, 20, 0, 0, 6.283); x.fill(); x.restore(); }
      x.fillStyle = '#b80d24'; x.beginPath(); x.arc(cx, cy, 12, 0, 6.283); x.fill(); x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(cx, cy, 6, 0, 6.283); x.fill();
    }
    for (i = 0; i <= 8; i++) { var dx = i * 128; x.fillStyle = '#f6c21a'; x.beginPath(); x.moveTo(dx, 88); x.lineTo(dx + 10, 118); x.lineTo(dx, 148); x.lineTo(dx - 10, 118); x.fill(); }
    var t = new TH.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  /* CHẬU: thân gốm đỏ hoa văn vàng, đế gỗ sơn son, viền vàng, đất + đồng xu vàng. userData.top = độ cao mặt đất trong chậu */
  function pot(r) {
    mats(); if (!tex.pot) tex.pot = potTex();
    var h = r, st = r * .18, g = new TH.Group(), V = function (a) { return new TH.Vector2(a[0] * r, a[1] * h); }, i;
    var body = new TH.Mesh(new TH.LatheGeometry([[.52, 0], [.62, .05], [.86, .2], [1, .5], [.96, .78], [.84, .93], [.9, 1]].map(V), 48),
      M({ map: tex.pot, roughness: .3, metalness: .1, emissive: 0x3a0008, emissiveIntensity: .45, side: TH.DoubleSide }));
    body.position.y = st; g.add(body);
    var stand = new TH.Mesh(new TH.CylinderGeometry(r * .74, r * .86, st, 40), M({ color: 0x5a0a14, roughness: .5, emissive: 0x200004 })); stand.position.y = st / 2; g.add(stand);
    [[.8, st, .045], [.92, st + h, .07]].forEach(function (q) { var t = new TH.Mesh(new TH.TorusGeometry(r * q[0], r * q[2], 8, 48), gold); t.rotation.x = Math.PI / 2; t.position.y = q[1]; g.add(t); });
    var soil = new TH.Mesh(new TH.CircleGeometry(r * .86, 32), new TH.MeshLambertMaterial({ color: 0x4a2a14 })); soil.rotation.x = -Math.PI / 2; soil.position.y = st + h * .96; g.add(soil);
    for (i = 0; i < 10; i++) {
      var a = i / 10 * 6.283 + rnd(0, .4), d = r * rnd(.3, .78), cn = new TH.Mesh(new TH.CylinderGeometry(r * .09, r * .09, r * .016, 14), gold);
      cn.position.set(Math.cos(a) * d, st + h * .96 + r * .01, Math.sin(a) * d); cn.rotation.set(rnd(-.25, .25), 0, rnd(-.25, .25)); g.add(cn);
    }
    g.userData.top = st + h * .96; return g;
  }
  /* CÂU ĐỐI treo dọc: nền đỏ viền vàng, chữ vàng xếp từng từ một hàng */
  function coupletTex(words) {
    var W = 200, H = 720, c = cv(W, H), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, W, 0), n = words.length, i;
    g.addColorStop(0, '#c8101f'); g.addColorStop(.5, '#e0182e'); g.addColorStop(1, '#b30d1c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#f6c21a'; x.lineWidth = 7; x.strokeRect(8, 8, W - 16, H - 16); x.lineWidth = 2; x.strokeRect(20, 20, W - 40, H - 40);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(80,0,0,.6)'; x.shadowBlur = 4;
    for (i = 0; i < n; i++) {
      var sz = 62; x.font = '900 ' + sz + 'px "Playfair Display",Georgia,serif'; var w = x.measureText(words[i]).width;
      if (w > W - 64) { sz = Math.floor(sz * (W - 64) / w); x.font = '900 ' + sz + 'px "Playfair Display",Georgia,serif'; }
      x.fillStyle = '#ffd84a'; x.fillText(words[i], W / 2, 50 + (i + .5) * (H - 100) / n);
    }
    var t = new TH.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function couplet(x, y, z, words, ph) {
    var g = new TH.Group(), pl = new TH.Mesh(new TH.PlaneGeometry(.95, 3.4), new TH.MeshBasicMaterial({ map: coupletTex(words), side: TH.DoubleSide, toneMapped: false, fog: false })), k;
    pl.position.y = -1.75; g.add(pl);
    var bar = new TH.Mesh(new TH.CylinderGeometry(.05, .05, 1.15, 10), gold); bar.rotation.z = Math.PI / 2; g.add(bar);
    var bot = new TH.Mesh(new TH.CylinderGeometry(.045, .045, 1.05, 10), gold); bot.rotation.z = Math.PI / 2; bot.position.y = -3.47; g.add(bot);
    [-.575, .575].forEach(function (dx) { var s = new TH.Mesh(new TH.SphereGeometry(.07, 10, 8), gold); s.position.x = dx; g.add(s); });
    var rope = new TH.Mesh(new TH.CylinderGeometry(.012, .012, 3, 6), red); rope.position.y = 1.5; g.add(rope);
    for (k = -1; k <= 1; k++) {
      var ta = new TH.Mesh(new TH.CylinderGeometry(.02, .02, .45, 6), k ? red : gold); ta.position.set(k * .4, -3.72, 0); g.add(ta);
      var bd = new TH.Mesh(new TH.SphereGeometry(.05, 8, 6), gold); bd.position.set(k * .4, -3.5, 0); g.add(bd);
    }
    g.position.set(x, y, z); S.add(g); sway.push({ g: g, p: ph, a: .03 });
  }
  /* DÂY PHÁO: dây vàng, hai hàng pháo đỏ đầu vàng xòe hai bên, quả to ở cuối */
  function crackers(x, y, z, ph) {
    var g = new TH.Group(), N = 14, im = new TH.InstancedMesh(new TH.CylinderGeometry(.06, .06, .34, 10), red, N * 2), tp = new TH.InstancedMesh(new TH.CylinderGeometry(.064, .064, .05, 10), gold, N * 2),
      m = new TH.Matrix4(), q = new TH.Quaternion(), e = new TH.Euler(), one = new TH.Vector3(1, 1, 1), a = .35, i, s, n = 0, P = new TH.Vector3(), D = new TH.Vector3();
    for (i = 0; i < N; i++) for (s = -1; s <= 1; s += 2) {
      e.set(0, 0, s * a); q.setFromEuler(e); D.set(s * Math.sin(a), -Math.cos(a), 0); P.set(0, -.15 - i * .2, 0);
      m.compose(P.clone().addScaledVector(D, .17), q, one); im.setMatrixAt(n, m);
      m.compose(P.clone().addScaledVector(D, .02), q, one); tp.setMatrixAt(n, m); n++;
    }
    g.add(im, tp);
    var L = N * .2 + .5, rope = new TH.Mesh(new TH.CylinderGeometry(.012, .012, L, 6), gold); rope.position.y = -L / 2 + .1; g.add(rope);
    var kn = new TH.Mesh(new TH.SphereGeometry(.09, 10, 8), gold); kn.position.y = .06; g.add(kn);
    var big = new TH.Mesh(new TH.CylinderGeometry(.1, .1, .5, 12), red); big.position.y = -N * .2 - .4; g.add(big);
    var bt = new TH.Mesh(new TH.CylinderGeometry(.105, .105, .06, 12), gold); bt.position.y = -N * .2 - .17; g.add(bt);
    for (i = -1; i <= 1; i++) { var ta = new TH.Mesh(new TH.CylinderGeometry(.015, .015, .35, 5), i ? red : gold); ta.position.set(i * .05, -N * .2 - .8, 0); g.add(ta); }
    g.position.set(x, y, z); S.add(g); sway.push({ g: g, p: ph, a: .05 });
  }
  /* DÂY ĐÈN LỒNG NHỎ + ĐÈN NHÁY vắt ngang phía trên */
  function garland() {
    var pts = [], i, cu, lg = new TH.SphereGeometry(.2, 16, 12), cap = new TH.CylinderGeometry(.07, .08, .05, 12), tas = new TH.CylinderGeometry(.01, .01, .35, 4), bg = new TH.SphereGeometry(.055, 8, 6);
    for (i = 0; i <= 20; i++) { var t = i / 20; pts.push(new TH.Vector3(-7 + 14 * t, 6.4 - 1.2 * Math.sin(Math.PI * t), -3.4)); }
    cu = new TH.CatmullRomCurve3(pts); S.add(new TH.Mesh(new TH.TubeGeometry(cu, 60, .025, 6, false), gold));
    for (i = 0; i <= 10; i++) {
      var p = cu.getPoint(i / 10), l = new TH.Group(), b = new TH.Mesh(lg, red); b.scale.y = .85; l.add(b);
      [.17, -.17].forEach(function (dy) { var c = new TH.Mesh(cap, gold); c.position.y = dy; l.add(c); });
      var ta = new TH.Mesh(tas, gold); ta.position.y = -.37; l.add(ta); l.position.set(p.x, p.y - .24, p.z); S.add(l); sway.push({ g: l, p: i, a: .08 });
    }
    for (i = 0; i < 40; i++) {
      var p2 = cu.getPoint((i + .5) / 40), bm = new TH.Mesh(bg, new TH.MeshBasicMaterial({ color: i % 2 ? 0xffe07a : 0xffa0c0, toneMapped: false }));
      bm.position.set(p2.x, p2.y - .06, p2.z); S.add(bm); bulbs.push(bm);
    }
  }
  /* CHẬU QUẤT: tán lá xanh + quả quất cam, chậu hoa văn */
  function kumquat(x, z, s) {
    var g = new TH.Group(), p = pot(.5 * s), top = p.userData.top, i; g.add(p);
    var tr = new TH.Mesh(new TH.CylinderGeometry(.045 * s, .07 * s, 1.1 * s, 8), new TH.MeshLambertMaterial({ color: 0x4a2a16 })); tr.position.y = top + .55 * s; g.add(tr);
    var gm = new TH.MeshLambertMaterial({ color: 0x2f8a3a }), cy = top + 1.25 * s;
    for (i = 0; i < 9; i++) { var b = new TH.Mesh(new TH.SphereGeometry(rnd(.3, .45) * s, 12, 9), gm); b.position.set(rnd(-.4, .4) * s, cy + rnd(-.3, .35) * s, rnd(-.4, .4) * s); g.add(b); }
    var N = 90, im = new TH.InstancedMesh(new TH.SphereGeometry(.075 * s, 8, 6), M({ color: 0xff8c00, emissive: 0x6a2a00, emissiveIntensity: .5, roughness: .5 }), N), m = new TH.Matrix4(), v = new TH.Vector3();
    for (i = 0; i < N; i++) { v.set(rnd(-1, 1), rnd(-.7, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(.55, .8) * s); m.makeTranslation(v.x, cy + v.y * .9, v.z); im.setMatrixAt(i, m); }
    g.add(im); g.position.set(x, -1.4, z); S.add(g);
  }
  window.HTDeco = {
    pot: pot,
    init: function (th, sc) { TH = th; S = sc; mats(); },
    build: function () {
      var f = [
        function () { var cx = window.innerWidth / window.innerHeight < 1.1 ? 3.5 : 4.6; couplet(-cx, 6.2, -2.7, ['XUÂN', 'VỀ', 'PHÚC', 'LỘC', 'ĐẦY', 'NHÀ'], 0); couplet(cx, 6.2, -2.7, ['TẾT', 'ĐẾN', 'AN', 'KHANG', 'THỊNH', 'VƯỢNG'], 2); },
        function () { crackers(-2.7, 6.1, -3.0, 1); crackers(2.7, 6.1, -3.0, 3.5); },
        garland,
        function () { kumquat(-4.3, -1.8, 1.1); kumquat(4.3, -1.8, 1.1); }
      ];
      f.forEach(function (fn) { try { fn(); } catch (e) { console.warn('Trang trí lỗi', e); } });
    },
    frame: function (dt, tm) {
      sway.forEach(function (o) { o.g.rotation.z = Math.sin(tm * 1.1 + o.p) * o.a; });
      bulbs.forEach(function (b, i) { b.scale.setScalar(.8 + .45 * Math.sin(tm * 3 + i * 1.7)); });
    }
  };
})();
