/* TAY HỔ: hai tay thật của cọp đưa tới núm nắp, đậy nắp rồi cầm nắp tráo. shuffle.js nối vào game.js. */
(function () {
  var G, TH, paws = [], on = false, mv = 0, MT = 1, done = null, LID = .62;
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  /* TAY THẬT CỦA CỌ P: chỉ XOAY xương bắt tay + cẳng tay (IK 2 khớp). Không scale, không vẽ tay giả,
     nên chiều dài và độ dày mọi bộ phận giữ nguyên 100%. Với không tới thì cả thân cọp dịch lại gần. */
  var PAW = .035 * 3; /* tâm bàn tay cách cổ tay (đơn vị xương) */
  var w = 0, ax = 0, ay = 0, az = 0, base = null;
  function mk(side, bone) { return { side: side, n: bone, pos: new TH.Vector3(), from: new TH.Vector3(), slot: null }; }
  function bones(p) {
    var tg = G.tiger(), R = window.TigerRig; if (!tg || !R || !tg.bones) return null;
    return { up: tg.bones[R.IDX['upperarm.' + p.n]], fo: tg.bones[R.IDX['forearm.' + p.n]], ha: tg.bones[R.IDX['hand.' + p.n]] };
  }
  function wp(o) { return o.getWorldPosition(new TH.Vector3()); }
  function tip(p, b) { return b.ha.localToWorld(new TH.Vector3(p.n === 'L' ? PAW : -PAW, 0, 0)); }
  /* xoay 1 xương sao cho hướng from → hướng to (tính trong hệ thế giới) */
  function aim(bone, from, to) {
    var d = new TH.Quaternion().setFromUnitVectors(from.normalize(), to.normalize());
    var q = bone.getWorldQuaternion(new TH.Quaternion()), pq = bone.parent.getWorldQuaternion(new TH.Quaternion());
    bone.quaternion.copy(pq.invert().multiply(d.multiply(q))); bone.updateMatrixWorld(true);
  }
  function solve(p) {
    var b = bones(p); if (!b) return;
    var u0 = b.up.quaternion.clone(), f0 = b.fo.quaternion.clone(), h0 = b.ha.quaternion.clone();
    b.ha.quaternion.identity(); b.up.updateMatrixWorld(true);
    var S = wp(b.up), E = wp(b.fo), C = tip(p, b), l1 = S.distanceTo(E), l2 = E.distanceTo(C);
    var d = p.pos.clone().sub(S), L = Math.max(Math.abs(l1 - l2) + .01, Math.min(d.length(), l1 + l2 - .005)), dir = d.normalize();
    var T = S.clone().addScaledVector(dir, L), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    var pole = new TH.Vector3(p.side, -.35, -.2); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    var el = S.clone().addScaledVector(dir, a).addScaledVector(pole, h);
    aim(b.up, E.sub(S), el.clone().sub(S));
    var E2 = wp(b.fo); aim(b.fo, tip(p, b).sub(E2), T.sub(E2));
    /* trộn mượt với dáng đang diễn của cọp */
    b.up.quaternion.copy(u0.slerp(b.up.quaternion, w)); b.fo.quaternion.copy(f0.slerp(b.fo.quaternion, w)); b.ha.quaternion.copy(h0.slerp(b.ha.quaternion, w));
    b.up.updateMatrixWorld(true);
  }
  function goal(p) {
    if (p.slot) { var s = p.slot; return new TH.Vector3(s.g.position.x, s.g.position.y + (s.lift.position.y + .93) * LID + .26, s.g.position.z + .12); }
    var b = bones(p), h = b ? wp(b.up) : new TH.Vector3(p.side, 1.6, -1.8); return h.add(new TH.Vector3(p.side * .35, -.55, .65));
  }
  function show() {
    if (on) return;
    on = true;
    paws.forEach(function (p) { p.slot = null; var b = bones(p); if (b) { b.up.updateMatrixWorld(true); p.pos.copy(tip(p, b)); } p.from.copy(p.pos); });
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
  /* thân cọp đi theo hai nắp đang cầm: chỉ tịnh tiến, không co giãn */
  function body(dt) {
    var tg = G.tiger(); if (!tg) return;
    if (!base) base = tg.g.position.clone();
    var tx = 0, ty = 0, tz = 0, act = on ? paws.filter(function (p) { return p.slot; }) : [];
    if (act.length) {
      act.forEach(function (p) { var g = goal(p); tx += g.x / act.length; ty += g.y / act.length; tz += p.slot.g.position.z / act.length; });
      tx = Math.max(-1.6, Math.min(1.6, tx - (act.length === 1 ? act[0].side * .8 : 0)));
      ty = 0; tz = 0;
    }
    var T = window.__T || {}, k = Math.min(1, dt * 10); ax += (tx - ax) * k; ay += (ty - ay) * k; az += (tz - az) * k;
    tg.g.position.set(base.x + ax, base.y + ay, base.z + az + (T.dz === undefined ? -.22 : T.dz));
    tg.g.updateMatrixWorld(true);
    /* chồm tới bàn: chỉ XOAY xương; đầu xoay bù để mặt vẫn nhìn khách; chùm lông đỉnh đầu gập vào trong mũ */
    lean += ((act.length ? (T.lean || .45) : .1) - lean) * k;
    tilt(tg, 'spine', lean); tilt(tg, 'head', -lean * .85);
  }
  var lean = 0;
  function tilt(tg, n, a) {
    var b = tg.bones[window.TigerRig.IDX[n]]; if (!b) return;
    var q = b.getWorldQuaternion(new TH.Quaternion()), pq = b.parent.getWorldQuaternion(new TH.Quaternion());
    b.quaternion.copy(pq.invert().multiply(new TH.Quaternion().setFromAxisAngle(new TH.Vector3(1, 0, 0), a).multiply(q))); b.updateMatrixWorld(true);
  }
  window.HTPaw = {
    init: function (o) { G = o; TH = o.TH; paws = [mk(-1, 'R'), mk(1, 'L')]; },
    frame: function (dt) {
      body(dt);
      w += ((on ? 1 : 0) - w) * Math.min(1, dt * 11);
      if (!on && w < .02) return;
      mv += dt;
      var u = Math.min(1, mv / MT), e = u * u * (3 - 2 * u);
      paws.forEach(function (p) { if (on) p.pos.lerpVectors(p.from, goal(p), e); solve(p); });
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
      on = false;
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
