/* TAY HỔ: hai tay vươn từ vai cọp tới núm nắp, đậy nắp rồi cầm nắp tráo. shuffle.js nối vào game.js. */
(function () {
  var G, TH, paws = [], on = false, mv = 0, MT = 1, done = null, LID = .75;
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
    var p = { g: g, skin: skin, arm: add(new TH.SphereGeometry(.01, 4, 3), skin), root: add(new TH.SphereGeometry(.34, 18, 12), plain),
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
  /* một cánh tay liền, cong ra hai bên và luôn nằm dưới mặt cọp */
  function draw(p) {
    var h = shoulder(p), e = new TH.Vector3().addVectors(h, p.pos).multiplyScalar(.5);
    e.x += p.side * .55; e.y = Math.max(h.y, p.pos.y) + .1;
    var old = p.arm.geometry;
    p.arm.geometry = new TH.TubeGeometry(new TH.QuadraticBezierCurve3(h, e, p.pos), 18, .29, 14, false);
    old.dispose();
    p.root.position.copy(h); p.hand.position.copy(p.pos);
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
  window.HTPaw = {
    init: function (o) { G = o; TH = o.TH; paws = [mk(), mk()]; paws[0].side = -1; },
    frame: function (dt) {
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
      var steps = LG.plan(5, n, .85, .2).map(function (s) { return { dur: s.dur, pairs: [s.pairs[0]] }; });
      var last = steps[steps.length - 1].pairs[0];
      for (var k = 0; k < 12; k++) {
        var a, b;
        do { a = Math.floor(Math.random() * 5); b = Math.floor(Math.random() * 5); }
        while (a === b || (Math.min(a, b) === Math.min(last[0], last[1]) && Math.max(a, b) === Math.max(last[0], last[1])));
        last = [a, b];
        steps.push({ dur: Math.max(.09, .17 - k * .012), pairs: [last] });
      }
      return steps;
    }
  };
})();
