/* CÂY HOA ANH ĐÀO 3D: model "Sakura Tree 01 - Low Poly" của Jogoss (CC BY 4.0, sketchfab.com/thejogoss9), đã nén thành sakura.bin + 2 ảnh.
   HTSakura.make(THREE, cao) -> Group, gốc cây tại (0,0,0). Lỗi tải thì cây không hiện, game vẫn chạy. */
(function () {
  var PARTS = [{ off: 0, v: 3428, i: 14541 }, { off: 97644, v: 4320, i: 6480 }], data = null;
  window.HTSakura = {
    make: function (TH, h) {
      var g = new TH.Group(), ld = new TH.TextureLoader();
      function tex(u) { var t = ld.load(u); t.flipY = false; t.anisotropy = 4; return t; }
      var mats = [new TH.MeshLambertMaterial({ map: tex('sakura-bark.webp?v=1'), side: TH.DoubleSide, emissive: 0x2a1208 }),
        new TH.MeshBasicMaterial({ map: tex('sakura-hoa.webp?v=1'), side: TH.DoubleSide, alphaTest: .22, toneMapped: false, color: 0xffdbe8 })];
      data = data || fetch('sakura.bin?v=1').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); });
      data.then(function (buf) {
        PARTS.forEach(function (p, k) {
          var geo = new TH.BufferGeometry(), o = p.off;
          geo.setAttribute('position', new TH.BufferAttribute(new Float32Array(buf, o, p.v * 3), 3)); o += p.v * 12;
          geo.setAttribute('uv', new TH.BufferAttribute(new Float32Array(buf, o, p.v * 2), 2)); o += p.v * 8;
          geo.setIndex(new TH.BufferAttribute(new Uint16Array(buf, o, p.i), 1)); geo.computeVertexNormals();
          g.add(new TH.Mesh(geo, mats[k]));
        });
      }).catch(function (e) { console.warn('Chưa tải được cây anh đào', e); });
      g.scale.setScalar(h);
      return g;
    }
  };
})();
