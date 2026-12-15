/* TẾT 3D: (1) cọp đội MŨ THẦN TÀI (bỏ băng đỏ), (2) sân Tết truyền thống: nền hoàng hôn ửng hồng, vườn mai vàng + đào hồng 3D hai bên,
   đèn lồng đung đưa, sàn gạch Bát Tràng. Nối vào game.js qua shuffle.js: HTTet.init({TH,S,R,cam,floor,tiger}) rồi HTTet.frame(dt, tm) mỗi khung hình.
   Hỏng chỗ nào thì bỏ qua chỗ đó, game vẫn chạy. KHÔNG co giãn/kéo dài cọp: mũ chỉ đặt lên đầu theo xương đầu. */
(function () {
  var TH, S, cam, floorM, tigerFn, hat = null, hatTried = 0, trees = [], lanterns = [], wall = null, ready = false;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function mat(o) { return new TH.MeshStandardMaterial(o); }

  /* ---------------- MŨ THẦN TÀI ---------------- */
  function plaqueTex() {
    var c = cv(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 120);
    g.addColorStop(0, '#ffe36a'); g.addColorStop(1, '#e0a400'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 120, 0, 6.283); x.fill();
    x.fillStyle = '#c8101f'; x.beginPath(); x.arc(128, 128, 92, 0, 6.283); x.fill();
    x.strokeStyle = '#ffe36a'; x.lineWidth = 5; x.beginPath(); x.arc(128, 128, 80, 0, 6.283); x.stroke();
    x.fillStyle = '#ffe36a'; x.font = '900 80px "Playfair Display",Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LỘC', 128, 134);
    return new TH.CanvasTexture(c);
  }
  /* cánh chuồn: tấm dẹt đầu tròn */
  function wingGeo(L, Hh) {
    var sh = new TH.Shape(); sh.moveTo(0, -Hh / 2); sh.lineTo(L - Hh / 2, -Hh / 2); sh.absarc(L - Hh / 2, 0, Hh / 2, -Math.PI / 2, Math.PI / 2, false); sh.lineTo(0, Hh / 2); sh.closePath();
    return new TH.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 });
  }
  function makeHat() {
    var RED = mat({ color: 0xc90f1f, roughness: .42, metalness: .15, emissive: 0x55000a, emissiveIntensity: .6 }),
        GOLD = mat({ color: 0xffc61a, roughness: .25, metalness: .7, emissive: 0x6a4200, emissiveIntensity: .6 });
    var g = new TH.Group(), V = function (p) { return new TH.Vector2(p[0], p[1]); };
    g.add(new TH.Mesh(new TH.LatheGeometry([[0, 0], [.66, 0], [.65, .2], [.58, .4], [.4, .48], [0, .5]].map(V), 40), RED));
    var crown = new TH.Mesh(new TH.SphereGeometry(.46, 32, 18, 0, 6.283, 0, 1.571), RED); crown.scale.set(1, 1.05, .8); crown.position.set(0, .4, -.16); g.add(crown);
    [[.665, .04, .055], [.6, .37, .03]].forEach(function (r) { var t = new TH.Mesh(new TH.TorusGeometry(r[0], r[2], 10, 48), GOLD); t.rotation.x = Math.PI / 2; t.position.y = r[1]; g.add(t); });
    var pearl = new TH.Mesh(new TH.SphereGeometry(.11, 20, 14), GOLD); pearl.position.set(0, .94, -.16); g.add(pearl);
    var pl = new TH.Mesh(new TH.CircleGeometry(.23, 32), new TH.MeshBasicMaterial({ map: plaqueTex(), transparent: true, toneMapped: false })); pl.position.set(0, .23, .68); pl.rotation.x = -.06; g.add(pl);
    [-1, 1].forEach(function (s) {
      var w = new TH.Group(), edge = new TH.Mesh(wingGeo(.62, .26), GOLD), body = new TH.Mesh(wingGeo(.56, .17), RED); body.position.set(.02, 0, .03);
      w.add(edge, body); w.position.set(s * .52, .32, -.2); w.scale.x = s; w.rotation.z = s * .14; g.add(w);
    });
    g.traverse(function (m) { m.frustumCulled = false; });
    return g;
  }
  var hatRel = null, hatOff = null, patched = false, HAT_Y = .85, HAT_S = 1.02;
  /* màu cọp ấm hơn (cam vàng) – chỉ đổi màu da/lông, không đổi hình; decal logo ngực lùi lại để không đè lên nắp */
  function patchTiger(tg) {
    patched = true; window.__tg = tg;
    /* đội mũ thì chùm lông đỉnh đầu nằm trong mũ: bỏ vẽ các mặt thuộc xương 'hair' (không co giãn gì) */
    tg.g.traverse(function (m) {
      if (!m.isSkinnedMesh) return; var ge = m.geometry, si = ge.attributes.skinIndex, sw = ge.attributes.skinWeight, ix = ge.index; if (!si || !ix) return;
      var h = window.TigerRig.IDX.hair, keep = [], i, j, v, n, a = ['getX', 'getY', 'getZ', 'getW'];
      function isHair(v) { var t = 0, all = 0; for (j = 0; j < 4; j++) { var wt = sw[a[j]](v); all += wt; if (si[a[j]](v) === h) t += wt; } return t > all * .35; }
      for (i = 0; i < ix.count; i += 3) { n = 0; for (v = 0; v < 3; v++) if (isHair(ix.getX(i + v))) n++; if (n < 2) keep.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)); }
      ge.setIndex(keep);
    });
    tg.g.traverse(function (m) {
      var ms = m.material; if (!m.isMesh || !ms) return; (Array.isArray(ms) ? ms : [ms]).forEach(function (mt) {
        if (mt.polygonOffset && mt.polygonOffsetFactor < 0) { mt.polygonOffsetFactor = -1; mt.polygonOffsetUnits = -1; mt.needsUpdate = true; }
        if (mt.isMeshStandardMaterial && mt.map && !mt.userData.warm) {
          mt.userData.warm = 1;
          mt.onBeforeCompile = function (sh) {
            sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' +
              'float mx_ = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b), mn_ = min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b);\n' +
              'float sat_ = (mx_ - mn_) / max(mx_, .001); float w_ = smoothstep(.10, .34, sat_) * step(diffuseColor.g, diffuseColor.r * 1.03) * step(diffuseColor.b, diffuseColor.g);\n' +
              'vec3 warm_ = vec3(1.0, .47, .07) * mx_ * 1.05; diffuseColor.rgb = mix(diffuseColor.rgb, warm_, w_ * .95);');
          };
          mt.customProgramCacheKey = function () { return 'warm1'; }; mt.needsUpdate = true;
        }
      });
    });
  }
  /* mũ bám theo xương đầu: cùng vị trí VÀ cùng hướng nên cọp gật/quay đầu mũ đi theo, không trượt */
  function placeHat(dt) {
    var tg = tigerFn(), R = window.TigerRig; if (!tg || !R || !tg.bones) return;
    if (!patched) patchTiger(tg);
    if (!hat) {
      try { if (tg.band) tg.band.visible = false; hat = makeHat(); S.add(hat); } catch (e) { hat = null; hatTried = 99; return; }
    }
    var hb = tg.bones[R.IDX['head']], p = new TH.Vector3(), q = new TH.Quaternion(), sc = new TH.Vector3();
    tg.band && (tg.band.visible = false);
    hb.updateWorldMatrix(true, false); hb.matrixWorld.decompose(p, q, sc);
    var k = tg.g.scale.x;
    if (!hatRel) {
      var qi = q.clone().invert();
      hatRel = qi.clone().multiply(new TH.Quaternion().setFromEuler(new TH.Euler(-.2, 0, 0)));
      hatOff = new TH.Vector3(0, k * HAT_Y, k * .2).applyQuaternion(qi);
      hat.scale.setScalar(k * HAT_S);
    }
    hat.position.copy(hatOff.clone().applyQuaternion(q).add(p));
    hat.quaternion.copy(q.multiply(hatRel));
  }

  /* ---------------- CÂY MAI / ĐÀO 3D ---------------- */
  function flowerGeo(r) {
    var sh = new TH.Shape(), i, a, step = Math.PI * 2 / 5;
    sh.moveTo(r * .28, 0);
    for (i = 0; i < 5; i++) { a = i * step; sh.bezierCurveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25, Math.cos(a + step) * r * 1.25, Math.sin(a + step) * r * 1.25, Math.cos(a + step) * r * .28, Math.sin(a + step) * r * .28); }
    return new TH.ShapeGeometry(sh, 6);
  }
  function tree(kind, x, z, h) {
    var g = new TH.Group(), mai = kind === 'mai', col = mai ? 0xffd21a : 0xff8fb8, em = mai ? 0x8a5a00 : 0x8a1a4a;
    var bark = mat({ color: 0x4a2a16, roughness: .9 }), pot = mat({ color: 0xb3121f, roughness: .5, metalness: .1 }), goldM = mat({ color: 0xf6c21a, metalness: .7, roughness: .3 });
    var by = .55;
    if (window.HTDeco && window.HTDeco.pot) { var pp = window.HTDeco.pot(.72); g.add(pp); by = pp.userData.top; }
    else {
      var p1 = new TH.Mesh(new TH.CylinderGeometry(.5, .36, .6, 24), pot); p1.position.y = .3; g.add(p1);
      var p2 = new TH.Mesh(new TH.TorusGeometry(.5, .04, 8, 24), goldM); p2.rotation.x = Math.PI / 2; p2.position.y = .58; g.add(p2);
    }
    var pts = [], tips = [];
    function branch(a, b, c, r, depth) {
      var cu = new TH.QuadraticBezierCurve3(a, b, c); g.add(new TH.Mesh(new TH.TubeGeometry(cu, 10, r, 6, false), bark));
      if (depth <= 0) { tips.push(c); return; }
      var n = depth === 2 ? 3 : 2;
      for (var i = 0; i < n; i++) { var dir = new TH.Vector3(rnd(-1, 1), rnd(.5, 1), rnd(-.5, .5)).normalize().multiplyScalar(rnd(.55, .9) * (depth === 2 ? 1 : .8)); var e = c.clone().add(dir); branch(c, c.clone().add(dir.clone().multiplyScalar(.5)).add(new TH.Vector3(rnd(-.15, .15), rnd(0, .2), 0)), e, r * .62, depth - 1); }
    }
    branch(new TH.Vector3(0, by - .05, 0), new TH.Vector3(rnd(-.25, .25), by + .55, 0), new TH.Vector3(rnd(-.2, .2), by + 1.35, 0), .1, 2);
    var N = 520, im = new TH.InstancedMesh(flowerGeo(.11), mat({ color: col, emissive: em, emissiveIntensity: .55, roughness: .6, side: TH.DoubleSide }), N), ro = new TH.Quaternion(), eu = new TH.Euler(), one = new TH.Vector3(), m4 = new TH.Matrix4(), i, t;
    for (i = 0; i < N; i++) { t = tips[i % tips.length]; var v = new TH.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(.1, .8)); eu.set(rnd(-.7, .4), rnd(-.7, .7), rnd(0, 6.283)); ro.setFromEuler(eu); one.setScalar(rnd(.7, 1.3)); m4.compose(v.add(t), ro, one); im.setMatrixAt(i, m4); }
    g.add(im);
    if (!mai) { var lf = new TH.InstancedMesh(new TH.SphereGeometry(.07, 6, 4), mat({ color: 0x2f8a3a, roughness: .8 }), 60); for (i = 0; i < 60; i++) { t = tips[i % tips.length]; m4.makeScale(1.3, .5, 1); m4.setPosition(t.x + rnd(-.6, .6), t.y + rnd(-.6, .4), t.z + rnd(-.4, .4)); lf.setMatrixAt(i, m4); } g.add(lf); }
    g.scale.setScalar(h / 3); g.position.set(x, -1.4, z); S.add(g); trees.push(g);
  }
  function lantern(x, y, z, sz) {
    sz = sz || 1;
    var g = new TH.Group(), r = mat({ color: 0xd9142c, emissive: 0xb00c1c, emissiveIntensity: .85, roughness: .35 }), go = mat({ color: 0xf6c21a, metalness: .75, roughness: .28, emissive: 0x4a3000 }), i;
    var b = new TH.Mesh(new TH.SphereGeometry(.42, 28, 18), r); b.scale.set(1, .86, 1); b.position.y = -1.5; g.add(b);
    for (i = 0; i < 6; i++) { var rb = new TH.Mesh(new TH.TorusGeometry(.42, .012, 6, 40), go); rb.scale.set(1, .86, 1); rb.position.y = -1.5; rb.rotation.y = i * Math.PI / 6; g.add(rb); }
    [.37, -.37].forEach(function (dy) { var c = new TH.Mesh(new TH.CylinderGeometry(.17, .19, .09, 20), go); c.position.y = -1.5 + dy; g.add(c); });
    var st = new TH.Mesh(new TH.CylinderGeometry(.012, .012, 1.14, 4), go); st.position.y = -.57; g.add(st);
    for (i = 0; i < 7; i++) { var a = (i / 7) * Math.PI * 2, ta = new TH.Mesh(new TH.CylinderGeometry(.008, .008, .4, 4), i % 2 ? r : go); ta.position.set(Math.cos(a) * .07, -2.1, Math.sin(a) * .07); g.add(ta); }
    var kn = new TH.Mesh(new TH.SphereGeometry(.07, 10, 8), r); kn.position.y = -1.88; g.add(kn);
    g.scale.setScalar(sz); g.position.set(x, y + 1.5 * sz, z); g.userData.s = rnd(0, 6); S.add(g); lanterns.push(g);
  }

  /* ---------------- PHÔNG NỀN TẾT ---------------- */
  function wallTex() {
    var W = 2048, H = 1024, c = cv(W, H), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, H), i, k;
    g.addColorStop(0, '#4a0610'); g.addColorStop(.4, '#a81c26'); g.addColorStop(.75, '#f0703c'); g.addColorStop(1, '#ffc880'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    g = x.createRadialGradient(W / 2, H * .72, 20, W / 2, H * .72, 620); g.addColorStop(0, 'rgba(255,240,180,.85)'); g.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    /* vườn mai đào xa mờ */
    for (i = 0; i < 70; i++) {
      var bx = i * 30 + rnd(0, 20), by = H - rnd(10, 90), sc = rnd(.8, 1.5), mai = Math.random() < .5;
      x.fillStyle = 'rgba(70,14,22,.5)'; x.fillRect(bx - 3 * sc, by - 60 * sc, 6 * sc, 64 * sc);
      for (k = 0; k < 12; k++) { var ox = rnd(-45, 45) * sc, oy = -60 * sc - rnd(0, 50) * sc, rr = rnd(9, 20) * sc; x.fillStyle = 'rgba(96,20,30,.45)'; x.beginPath(); x.arc(bx + ox, by + oy, rr, 0, 6.283); x.fill(); x.fillStyle = mai ? 'rgba(255,214,60,.85)' : 'rgba(255,165,200,.85)'; x.beginPath(); x.arc(bx + ox + 3, by + oy - 2, rr * .6, 0, 6.283); x.fill(); }
    }
    /* cành mai đào rủ từ trên xuống ở hai góc */
    function limb(x0, dir, mai) {
      var px = x0, py = -10, a = dir * .5;
      for (var s = 0; s < 9; s++) { var nx = px + Math.cos(a) * 80 * dir * -1 * -1 + dir * 36, ny = py + 70 + rnd(0, 20); x.strokeStyle = '#3a1810'; x.lineWidth = 6 - s * .4; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
        for (var q = 0; q < 14; q++) { var fx = nx + rnd(-70, 70), fy = ny + rnd(-50, 60); x.fillStyle = mai ? '#ffd21a' : '#ff8fb8'; x.beginPath(); x.arc(fx, fy, rnd(4, 8), 0, 6.283); x.fill(); x.fillStyle = mai ? '#ffe98a' : '#ffd0e0'; x.beginPath(); x.arc(fx - 2, fy - 2, 3, 0, 6.283); x.fill(); }
        px = nx; py = ny; a += rnd(-.3, .3); }
    }
    limb(60, 1, true); limb(W - 60, -1, false); limb(430, 1, false); limb(W - 430, -1, true);
    for (i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,230,140,' + rnd(.15, .5) + ')'; x.beginPath(); x.arc(rnd(0, W), rnd(0, H * .8), rnd(1, 3), 0, 6.283); x.fill(); }
    var t = new TH.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function floorTex() {
    var c = cv(512, 512), x = c.getContext('2d'), i, j; x.fillStyle = '#8a2a1a'; x.fillRect(0, 0, 512, 512);
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { var X = i * 128, Y = j * 128; x.fillStyle = (i + j) % 2 ? '#b5442a' : '#9a3220'; x.fillRect(X + 3, Y + 3, 122, 122); x.strokeStyle = 'rgba(255,214,120,.5)'; x.lineWidth = 3; x.strokeRect(X + 16, Y + 16, 96, 96); x.beginPath(); x.arc(X + 64, Y + 64, 26, 0, 6.283); x.stroke(); x.fillStyle = 'rgba(255,214,120,.35)'; x.beginPath(); x.arc(X + 64, Y + 64, 8, 0, 6.283); x.fill(); }
    var t = new TH.CanvasTexture(c); t.wrapS = t.wrapT = TH.RepeatWrapping; t.repeat.set(14, 14); t.anisotropy = 4; return t;
  }
  function build() {
    if (window.HTDeco) window.HTDeco.init(TH, S);
    wall = new TH.Mesh(new TH.PlaneGeometry(56, 28), new TH.MeshBasicMaterial({ map: wallTex(), fog: false, toneMapped: false })); wall.position.set(0, 6, -9); S.add(wall);
    if (floorM) { floorM.material.map = floorTex(); floorM.material.color.set(0x8c7f78); floorM.material.needsUpdate = true; }
    tree('mai', -3.7, -3.4, 3.6); tree('mai', 3.7, -3.4, 3.6);
    /* anh đào: một cây lớn ngay sau lưng cọp, hai cây nhỏ hai bên */
    if (window.HTSakura) [[0, -5.4, 8.2, .5], [.2, -5.7, 7.6, 3.6], [-5.6, -6.2, 6.2, 2.1], [5.6, -6.2, 6.2, 4]].forEach(function (p) { var t = window.HTSakura.make(TH, p[2]); t.position.set(p[0], -1.4, p[1]); t.rotation.y = p[3]; S.add(t); trees.push(t); });
    [[-2.4, 3.9, 1], [2.4, 3.9, 1], [-5.2, 3.6, 1.15], [5.2, 3.6, 1.15], [0, 4.6, .9], [-3.8, 4.4, .8], [3.8, 4.4, .8]].forEach(function (p, i) { lantern(p[0], p[1], -5 - (i % 2), p[2]); });
    if (window.HTDeco) window.HTDeco.build();
    ready = true;
  }
  window.HTTet = {
    init: function (o) { TH = o.TH; S = o.S; cam = o.cam; floorM = o.floor; tigerFn = o.tiger; try { build(); } catch (e) { console.warn('Nền Tết lỗi', e); } },
    frame: function (dt, tm) {
      if (!ready) return;
      try {
        lanterns.forEach(function (l) { l.rotation.z = Math.sin(tm * 1.2 + l.userData.s) * .07; });
        trees.forEach(function (t, i) { t.rotation.z = Math.sin(tm * .8 + i) * .012; });
        if (window.HTDeco) window.HTDeco.frame(dt, tm);
        if (hatTried < 99) placeHat(dt);
      } catch (e) { hatTried = 99; }
    }
  };
})();
