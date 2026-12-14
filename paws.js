/* TAY HỔ: hai tay vươn từ vai cọp tới núm nắp, đậy nắp rồi cầm nắp tráo. shuffle.js nối vào game.js. */
(function () {
  var G, TH, paws = [], on = false, mv = 0, MT = 1, done = null, LID = .62;
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  /* lông cùng màu cọp: vàng kem, vằn nâu mảnh */
  function fur() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 64;
    var x = c.getContext('2d'); x.fillStyle = '#f4d25c'; x.fillRect(0, 0, 256, 64);
    x.fillStyle = '#8a5a1e'; [70, 120, 170].forEach(function (u) { x.fillRect(u, 0, 9, 64); });
    return new TH.CanvasTexture(c);
  }
  function mk() {
    var g = new TH.Group(), map = fur();
    var skin = new TH.MeshStandardMaterial({ map: map, roughness: .8, emissive: 0x3a2e08 });
    var plain = new TH.MeshStandardMaterial({ color: 0xf4d25c, roughness: .8, emissive: 0x3a2e08 });
    var cream = new TH.MeshStandardMaterial({ color: 0xfff3dc, roughness: .9, emissive: 0x2a2418 });
    function add(geo, mat) { var m = new TH.Mesh(geo, mat); m.castShadow = true; m.frustumCulled = false; g.add(m); return m; }
    var p = { g: g, skin: skin, up: add(new TH.CylinderGeometry(1, 1, 2, 16, 1), skin), fo: add(new TH.CylinderGeometry(1, 1, 2, 16, 1), skin), el: add(new TH.SphereGeometry(.25, 16, 12), plain), root: add(new TH.SphereGeometry(.27, 18, 12), plain),
      hand: new TH.Group(), pos: new TH.Vector3(), from: new TH.Vector3(), slot: null, side: 1 };
    var palm = new TH.Mesh(new TH.SphereGeometry(.42, 22, 16), plain); palm.scale.set(1, .62, 1.05); p.hand.add(palm);
    for (var i = 0; i < 4; i++) {
      var toe = new TH.Mesh(new TH.SphereGeometry(.14, 12, 10), cream);
      toe.position.set((i - 1.5) * .2, -.07, .36 - Math.abs(i - 1.5) * .06); p.hand.add(toe);
    }
    g.add(p.hand); g.visible = false; G.S.add(g); return p;
  }
  function shoulder(p) {
    var v = new TH.Vector3(), tg = G.tiger(), R = window.TigerRig;
    if (tg && R) {
      var a = tg.bones[R.IDX['upperarm.L']], b = tg.bones[R.IDX['upperarm.R']], va = new TH.Vector3(), vb = new TH.Vector3();
      a.getWorldPosition(va); b.getWorldPosition(vb);
      return (va.x < vb.x) === (p.side < 0) ? va : vb;
    }
    var back = Math.min.apply(null, G.slots.map(function (s) { return s.g.position.z; }));
    return v.set(p.side * .8, 1.2, back - 1.6);
  }
  function arms(hide) {
    var tg = G.tiger(), R = window.TigerRig;
    if (!tg || !R) return;
    ['upperarm.L', 'upperarm.R'].forEach(function (n) { var k = hide ? .001 : 1; tg.bones[R.IDX[n]].scale.set(k, k, k); });
  }
  function goal(p) {
    if (p.slot) { var s = p.slot; return new TH.Vector3(s.g.position.x, s.g.position.y + (s.lift.position.y + .93) * LID + .22, s.g.position.z); }
    var h = shoulder(p); return new TH.Vector3(h.x + p.side * .5, h.y - .6, h.z + 1);
  }
  /* Tay 2 đoạn (cánh tay trên + cẳng tay) có ĐỘ DÀI CỐ ĐỊNH đúng tỷ lệ xương cọp, độ dày cố định.
     Bàn tay chỉ với tới trong tầm tay; xa hơn thì thân cọp dịch theo (body()), tay KHÔNG dãn ra. */
  var UP = .6, FO = .5, RU = .27, RF = .23;
  function seg(m, a, b, r) {
    var d = new TH.Vector3().subVectors(b, a), len = d.length() || .001;
    m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(r, len / 2, r);
    m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.divideScalar(len));
  }
  function draw(p) {
    var h = shoulder(p), t = p.pos.clone(), d = new TH.Vector3().subVectors(t, h), L = d.length(), max = UP + FO - .02;
    if (L > max) { d.multiplyScalar(max / L); t.copy(h).add(d); L = max; }
    var dir = d.clone().normalize(), a = (UP * UP - FO * FO + L * L) / (2 * Math.max(L, .05)), hh = Math.sqrt(Math.max(0, UP * UP - a * a));
    var pole = new TH.Vector3(p.side * .8, -.5, .25); pole.sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
    var el = h.clone().add(dir.clone().multiplyScalar(a)).add(pole.multiplyScalar(hh));
    seg(p.up, h, el, RU); seg(p.fo, el, t, RF);
    p.el.position.copy(el); p.root.position.copy(h); p.hand.position.copy(t);
  }
  function show() {
    if (on) return;
    on = true; arms(true);
    paws.forEach(function (p) { p.slot = null; p.pos.copy(goal(p)); p.from.copy(p.pos); p.g.visible = true; });
  }
  function move(list, sec) {
    show();
    var l = list.slice().sort(function (a, b) { return a.g.position.x - b.g.position.x; });
    if (l.length === 1) { var left = l[0].g.position.x <= 0; paws[0].slot = left ? l[0] : null; paws[1].slot = left ? null : l[0]; }
    else { paws[0].slot = l[0]; paws[1].slot = l[1]; }
    paws.forEach(function (p) { p.from.copy(p.pos); });
    mv = 0; MT = Math.max(.001, sec);
    if (done) done();
    return new Promise(function (r) { done = r; });
  }
  var bx = 0, bt = 0, base = null;
  function body(dt) {
    var tg = G.tiger(); if (!tg) return;
    if (!base) base = tg.g.position.clone();
    var tx = 0, tl = 0;
    if (on) { var xs = paws.filter(function (p) { return p.slot; }).map(function (p) { return p.slot.g.position.x; }); if (xs.length) { tx = xs.reduce(function (a, b) { return a + b; }, 0) / xs.length; tx = Math.max(-2.2, Math.min(2.2, tx)); tl = 1; } }
    var k = Math.min(1, dt * 9); bx += (tx - bx) * k; bt += (tl - bt) * Math.min(1, dt * 6);
    tg.g.position.set(base.x + bx, base.y - .7 * bt, base.z + .3 * bt);
    tg.g.rotation.x = .1 * bt;
  }
  window.HTPaw = {
    init: function (o) { G = o; TH = o.TH; paws = [mk(), mk()]; paws[0].side = -1; },
    frame: function (dt) {
      body(dt);
      if (!on) return;
      mv += dt;
      var u = Math.min(1, mv / MT), e = u * u * (3 - 2 * u);
      paws.forEach(function (p) { p.pos.lerpVectors(p.from, goal(p), e); draw(p); });
      if (u >= 1 && done) { var r = done; done = null; r(); }
    },
    /* đậy nắp: từng cặp, tay nắm núm nắp đang mở rồi ấn xuống */
    cover: async function () {
      var groups = [[0, 1], [2, 3], [4]];
      for (var i = 0; i < groups.length; i++) {
        var l = groups[i].map(G.slotAt);
        await move(l, .32);
        l.forEach(function (s) { s.lt = 0; });
        await wait(520);
      }
    },
    grab: function (pair, dur) { return move(pair.map(G.slotAt), Math.min(.22, dur * .35)); },
    release: async function () {
      if (!on) return;
      paws.forEach(function (p) { p.slot = null; p.from.copy(p.pos); });
      mv = 0; MT = .28;
      await wait(340);
      on = false; arms(false); paws.forEach(function (p) { p.g.visible = false; });
    },
    /* chậm -> nhanh, rồi thêm một tràng tráo cực nhanh ở cuối */
    plan: function (LG, n) {
      /* tay cọp không dãn dài nên chỉ tráo hai nắp gần nhau (cách tối đa 1 nắp) */
      function near(pr) { var a = pr[0], b = pr[1]; if (Math.abs(a - b) > 2) b = a + (b > a ? 1 + Math.floor(Math.random() * 2) : -1 - Math.floor(Math.random() * 2)); return [a, b]; }
      var steps = LG.plan(5, n, .85, .2).map(function (s) { return { dur: s.dur, pairs: [near(s.pairs[0])] }; });
      var last = steps[steps.length - 1].pairs[0];
      for (var k = 0; k < 12; k++) {
        var a, b;
        do { a = Math.floor(Math.random() * 5); b = Math.floor(Math.random() * 5); if (Math.abs(a - b) > 2) b = a + (b > a ? 1 : -1); }
        while (a === b || (Math.min(a, b) === Math.min(last[0], last[1]) && Math.max(a, b) === Math.max(last[0], last[1])));
        last = [a, b];
        steps.push({ dur: Math.max(.09, .17 - k * .012), pairs: [last] });
      }
      return steps;
    }
  };
})();
