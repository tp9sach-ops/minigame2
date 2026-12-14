/* TAY HỔ: hai tay vươn từ vai cọp tới núm nắp, đậy nắp rồi cầm nắp tráo. shuffle.js nối vào game.js. */
(function () {
  var G, TH, paws = [], on = false, mv = 0, MT = 1, done = null, UP, KNOB = 1.07;
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function fur() {
    var c = document.createElement('canvas'); c.width = 64; c.height = 256;
    var x = c.getContext('2d'); x.fillStyle = '#f7a21b'; x.fillRect(0, 0, 64, 256);
    x.fillStyle = '#20140c'; for (var y = 30; y < 250; y += 52) x.fillRect(0, y, 64, 14);
    return new TH.CanvasTexture(c);
  }
  function mk() {
    var g = new TH.Group();
    var skin = new TH.MeshStandardMaterial({ map: fur(), roughness: .8, emissive: 0x3a2200 });
    var orange = new TH.MeshStandardMaterial({ color: 0xf7a21b, roughness: .8, emissive: 0x3a2200 });
    var cream = new TH.MeshStandardMaterial({ color: 0xfff0d2, roughness: .9 });
    function add(geo, mat) { var m = new TH.Mesh(geo, mat); m.castShadow = true; m.frustumCulled = false; g.add(m); return m; }
    var p = {
      g: g,
      upper: add(new TH.CylinderGeometry(.17, .22, 1, 14), skin),
      fore: add(new TH.CylinderGeometry(.2, .16, 1, 14), skin),
      elbow: add(new TH.SphereGeometry(.18, 14, 10), orange),
      hand: new TH.Group(), pos: new TH.Vector3(), from: new TH.Vector3(), slot: null, side: 1
    };
    var palm = new TH.Mesh(new TH.SphereGeometry(.34, 20, 14), orange); palm.scale.set(1, .6, 1.05); p.hand.add(palm);
    for (var i = 0; i < 4; i++) {
      var toe = new TH.Mesh(new TH.SphereGeometry(.11, 12, 8), cream);
      toe.position.set((i - 1.5) * .17, -.08, .3 - Math.abs(i - 1.5) * .05); p.hand.add(toe);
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
    if (p.slot) { var s = p.slot; return new TH.Vector3(s.g.position.x, s.g.position.y + s.lift.position.y + KNOB, s.g.position.z); }
    var h = shoulder(p); return new TH.Vector3(h.x + p.side * .5, h.y - .2, h.z + .9);
  }
  function seg(m, a, b) {
    var d = new TH.Vector3().subVectors(b, a), L = d.length() || .001;
    m.position.addVectors(a, b).multiplyScalar(.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / L));
  }
  function draw(p) {
    var h = shoulder(p), e = new TH.Vector3().addVectors(h, p.pos).multiplyScalar(.5);
    e.x += p.side * .7; e.y += .8;
    seg(p.upper, h, e); seg(p.fore, e, p.pos); p.elbow.position.copy(e); p.hand.position.copy(p.pos);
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
    init: function (o) { G = o; TH = o.TH; UP = new TH.Vector3(0, 1, 0); paws = [mk(), mk()]; paws[0].side = -1; },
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
