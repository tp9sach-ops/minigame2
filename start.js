/* Vào trang thấy ngay nút BẮT ĐẦU. Nạp TRƯỚC game.js.
   Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên, nên ghi lại nhạc + AudioContext của game rồi bật khi khách chạm. */
(function () {
  var auds = [], ctxs = [], EV = ['pointerup', 'touchend', 'click', 'keydown'];
  var A = window.Audio;
  window.Audio = function () { var a = new A(); auds.push(a); return a; };
  ['AudioContext', 'webkitAudioContext'].forEach(function (k) {
    var C = window[k]; if (!C) return;
    window[k] = function () { var c = new C(); ctxs.push(c); return c; };
  });
  function off() { EV.forEach(function (e) { document.removeEventListener(e, unlock, true); }); }
  function unlock() {
    ctxs.forEach(function (c) { if (c.state === 'suspended' && c.resume) c.resume(); });
    var bgm = auds[0]; if (!bgm) return;
    if (!bgm.paused) { off(); return; }
    var p = bgm.play(); if (p && p.then) p.then(off, function () {});
  }
  EV.forEach(function (e) { document.addEventListener(e, unlock, true); });
  document.addEventListener('DOMContentLoaded', function () { var g = document.getElementById('gate'); if (g) g.click(); });
})();

/* Sửa 15/12: tay cọp luôn thấy khi tráo + cây anh đào hoành tráng hơn. Chạy sau khi các file khác nạp xong. */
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
});
