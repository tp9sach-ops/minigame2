/* Cây hoa đào / anh đào / mai 3D dựng bằng code (nhẹ cho điện thoại), dùng chung cho cảnh làng Tết và cửa hàng.
   HTBlossom.make(TH, { kind: 'dao' | 'mai', h: chiều cao, pot: true|false, flowers: số hoa, clumps: số tán, crownOnly: chỉ tán (không thân) }) -> THREE.Group
   Mỗi cây chỉ 3 lần vẽ (thân, tán, hoa) để chạy mượt trên điện thoại. */
(function () {
  var COL = {
    dao: [0xff7fa6, 0xff94b6, 0xf2689a, 0xffa6c2, 0xe85a8c, 0xff8db0],
    mai: [0xffd21a, 0xffc400, 0xffe04a, 0xffb800]
  };
  var EM = { dao: 0x5a1030, mai: 0x7a5200 };
  var FL = { dao: [0xffc6da, 0xffe3ec, 0xffb3cb], mai: [0xffe98a, 0xfff2b0, 0xffd21a] };
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function flowerGeo(TH, r) {
    var sh = new TH.Shape(), i, a, st = Math.PI * 2 / 5;
    sh.moveTo(r * .28, 0);
    for (i = 0; i < 5; i++) { a = i * st; sh.bezierCurveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25, Math.cos(a + st) * r * 1.25, Math.sin(a + st) * r * 1.25, Math.cos(a + st) * r * .28, Math.sin(a + st) * r * .28); }
    return new TH.ShapeGeometry(sh, 4);
  }
  /* gộp nhiều hình thành một để giảm số lần vẽ */
  function merge(TH, parts) {
    var pos = [], nor = [], col = [], hasCol = false;
    parts.forEach(function (p) {
      var g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone(); g.applyMatrix4(p.matrix);
      var a = g.attributes.position.array, n = g.attributes.normal.array, i;
      for (i = 0; i < a.length; i++) { pos.push(a[i]); nor.push(n[i]); }
      if (p.color) { hasCol = true; for (i = 0; i < a.length / 3; i++) col.push(p.color.r, p.color.g, p.color.b); }
      g.dispose();
    });
    var G = new TH.BufferGeometry();
    G.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3));
    if (hasCol) G.setAttribute('color', new TH.Float32BufferAttribute(col, 3));
    return G;
  }
  function make(TH, o) {
    o = o || {};
    var kind = o.kind === 'mai' ? 'mai' : 'dao', h = o.h || 3, g = new TH.Group(), i, t, I = new TH.Matrix4();
    var nF = o.flowers === undefined ? 260 : o.flowers, nC = o.clumps || 12;
    var base = o.pot ? .55 : 0, tips = [], trunk = [];
    if (o.pot) {
      var pot = new TH.MeshLambertMaterial({ color: 0xb3121f }), gold = new TH.MeshLambertMaterial({ color: 0xf6c21a, emissive: 0x4a3000 });
      var p1 = new TH.Mesh(new TH.CylinderGeometry(.5, .36, .6, 20), pot); p1.position.y = .3; g.add(p1);
      var p2 = new TH.Mesh(new TH.TorusGeometry(.5, .045, 8, 20), gold); p2.rotation.x = Math.PI / 2; p2.position.y = .58; g.add(p2);
    }
    function branch(a, b, c, r, depth) {
      if (!o.crownOnly) trunk.push({ geo: new TH.TubeGeometry(new TH.QuadraticBezierCurve3(a, b, c), 5, r, 5, false), matrix: I });
      if (depth <= 0) { tips.push(c); return; }
      var n = depth === 2 ? 3 : 2, k;
      for (k = 0; k < n; k++) {
        var dir = new TH.Vector3(rnd(-1, 1), rnd(.45, 1), rnd(-.8, .8)).normalize().multiplyScalar(rnd(.7, 1.1) * (depth === 2 ? 1.1 : .85));
        var e = c.clone().add(dir);
        branch(c, c.clone().add(dir.clone().multiplyScalar(.5)).add(new TH.Vector3(rnd(-.15, .15), rnd(0, .2), rnd(-.1, .1))), e, r * .6, depth - 1);
      }
    }
    branch(new TH.Vector3(0, base, 0), new TH.Vector3(rnd(-.2, .2), base + .8, 0), new TH.Vector3(rnd(-.15, .15), base + 1.7, rnd(-.1, .1)), .13, 2);
    if (trunk.length) g.add(new TH.Mesh(merge(TH, trunk), new TH.MeshLambertMaterial({ color: 0x5a3320 })));
    /* tán lá: khối low-poly (icosahedron) hồng / vàng, mỗi khối một màu (tô theo đỉnh) */
    var cols = COL[kind].map(function (c) { return new TH.Color(c); }), cg = new TH.IcosahedronGeometry(1, 1), parts = [], q = new TH.Quaternion(), eu = new TH.Euler(), sc = new TH.Vector3(), pp = new TH.Vector3();
    for (i = 0; i < nC; i++) {
      t = tips[i % tips.length]; var s = rnd(.5, .9);
      sc.set(s * rnd(1, 1.25), s * rnd(.75, 1), s * rnd(1, 1.25)); pp.set(t.x + rnd(-.45, .45), t.y + rnd(-.2, .5), t.z + rnd(-.45, .45)); eu.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); q.setFromEuler(eu);
      parts.push({ geo: cg, matrix: new TH.Matrix4().compose(pp.clone(), q.clone(), sc.clone()), color: cols[i % cols.length] });
    }
    g.add(new TH.Mesh(merge(TH, parts), new TH.MeshStandardMaterial({ vertexColors: true, emissive: EM[kind], emissiveIntensity: .22, roughness: 1, flatShading: true })));
    /* hoa 5 cánh rải trên tán */
    if (nF > 0) {
      var fc = FL[kind], im = new TH.InstancedMesh(flowerGeo(TH, .13), new TH.MeshStandardMaterial({ color: 0xffffff, emissive: EM[kind], emissiveIntensity: .3, roughness: .7, side: TH.DoubleSide }), nF), m4 = new TH.Matrix4(), cc = new TH.Color();
      for (i = 0; i < nF; i++) {
        t = tips[i % tips.length];
        var v = new TH.Vector3(rnd(-1, 1), rnd(-.6, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(.4, 1.0));
        eu.set(rnd(-1, 1), rnd(-1, 1), rnd(0, 6.283)); q.setFromEuler(eu); sc.setScalar(rnd(.7, 1.4)); m4.compose(v.add(t), q, sc); im.setMatrixAt(i, m4);
        cc.setHex(fc[i % fc.length]); if (im.setColorAt) im.setColorAt(i, cc);
      }
      g.add(im);
    }
    g.scale.setScalar(h / 3);
    g.userData.sway = rnd(0, 6);
    return g;
  }
  window.HTBlossom = { make: make };
})();
