/* TAY HỔ: hai tay thật của cọp đưa tới núm nắp, đậy nắp rồi cầm nắp tráo. shuffle.js nối vào game.js. */
(function () {
  var G, TH, paws = [], on = false, mv = 0, MT = 1, done = null, LID = .57;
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
    p.sl = p.pos.distanceTo(S) - (l1 + l2 - .04); /* >0: tay không với tới, thân phải chồm thêm */
    var pole = new TH.Vector3(p.side, -.1, .55); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    var el = S.clone().addScaledVector(dir, a).addScaledVector(pole, h);
    aim(b.up, E.sub(S), el.clone().sub(S));
    var E2 = wp(b.fo); aim(b.fo, tip(p, b).sub(E2), T.sub(E2));
    /* trộn mượt với dáng đang diễn của cọp */
    b.up.quaternion.copy(u0.slerp(b.up.quaternion, w)); b.fo.quaternion.copy(f0.slerp(b.fo.quaternion, w)); b.ha.quaternion.copy(h0.slerp(b.ha.quaternion, w));
    b.up.updateMatrixWorld(true);
  }
  function goal(p) {
    if (p.slot) { var s = p.slot, v = new TH.Vector3(0, 1.04, 0); /* lòng bàn tay đặt ĐÚNG lên núm nắp (theo vị trí thật của nắp, kể cả khi nắp nghiêng/nhấc) */
      s.lift.updateWorldMatrix(true, false); s.lift.localToWorld(v); v.y += .03; v.z += .06; return v; }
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
      tx = Math.max(-2.15, Math.min(2.15, tx - (act.length === 1 ? act[0].side * .8 : 0)));
      var sl = -1; act.forEach(function (p) { if (p.sl !== undefined) sl = Math.max(sl, p.sl); });
      /* ít cúi người, thiếu tầm với thì cả thân cọp chồm tới (tịnh tiến) thay vì gập lưng */
      ty = 0; tz = Math.max(0, Math.min(.45, az + sl * .5));
    }
    var T = window.__T || {}, k = Math.min(1, dt * 10); ax += (tx - ax) * k; ay += (ty - ay) * k; az += (tz - az) * k;
    tg.g.position.set(base.x + ax, base.y + ay, base.z + az + (T.dz === undefined ? -.22 : T.dz));
    tg.g.updateMatrixWorld(true);
    /* chồm tới bàn: chỉ XOAY xương; đầu xoay bù hơn một chút để mặt luôn ngẩng nhìn khách, không cúi gằm */
    lean += ((act.length ? (T.lean || .22) : .1) - lean) * k;
    tilt(tg, 'spine', lean); tilt(tg, 'head', -lean * (T.head || 1.3));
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
    /* mở nắp: từng cặp, tay nắm núm rồi nhấc lên (nhịp chậm như bản đầu để khách kịp nhìn) */
    open: async function () {
      var groups = [[0, 1], [2, 3], [4]];
      for (var i = 0; i < groups.length; i++) {
        var l = groups[i].map(G.slotAt);
        await move(l, .26);
        l.forEach(function (s) { s.lt = 1; });
        await wait(380);
      }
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
    /* nhịp nhanh thì không chờ tay tới nơi, tay đuổi theo trong lúc nắp chạy */
    grab: function (pair, dur) { var p = move(pair.map(G.slotAt), Math.min(.22, dur * .35)); return dur < .2 ? Promise.resolve() : p; },
    release: async function () {
      if (!on) return;
      paws.forEach(function (p) { p.slot = null; p.from.copy(p.pos); });
      mv = 0; MT = .28;
      await wait(340);
      on = false;
    },
    /* chậm -> nhanh, cuối là một tràng cực nhanh. Chỉ tráo hai nắp cạnh nhau (tay không dãn, nắp không đụng nắp thứ ba),
       không lặp lại cặp vừa tráo.
       GIAI ĐOẠN ĐẦU (chậm) dài đúng SLOW_SEC giây (tính cả thời gian tay với tới nắp), tối đa SLOW_MAX nhịp, kết thúc ở END giây/nhịp
       để nối liền mạch với tràng nhanh. Muốn đổi thời gian giai đoạn đầu: sửa SLOW_SEC. */
    plan: function (LG, n) {
      var last = -1, FAST = 20, SLOW_SEC = 3, SLOW_MAX = 8, END = .17;
      function pair() { var a; do { a = Math.floor(Math.random() * 4); } while (a === last); last = a; return [[a, a + 1]]; }
      /* một nhịp tốn: thời lượng tráo + thời gian tay với tới (grab bỏ qua chờ khi dur < .2) */
      function cost(d) { return d + (d < .2 ? 0 : Math.min(.22, d * .35)); }
      var cnt = Math.max(1, Math.min(n, SLOW_MAX));
      function total(t0) { var s = 0, k, u; for (k = 0; k < cnt; k++) { u = cnt > 1 ? k / (cnt - 1) : 1; s += cost(t0 + (END - t0) * Math.pow(u, .8)); } return s; }
      var lo = END, hi = 1.5, i;
      for (i = 0; i < 30; i++) { var mid = (lo + hi) / 2; if (total(mid) > SLOW_SEC) hi = mid; else lo = mid; }
      var steps = LG.plan(5, cnt, lo, END).map(function (s) { return { dur: s.dur, pairs: pair() }; });
      for (var k = 0; k < FAST; k++) steps.push({ dur: Math.max(.07, .15 - k * .006), pairs: pair() });
      return steps;
    }
  };
})();
