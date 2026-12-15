/* Giao diện TẾT: đổi màu sàn 3D (phải nạp TRƯỚC game.js) + lì xì rơi. */
(function () {
  var T = window.THREE;
  if (T && T.MeshStandardMaterial) {
    var M = T.MeshStandardMaterial;
    var W = function (p) { if (p && p.color === 0x0a2e21) p.color = 0x3a0a10; return new M(p); };
    W.prototype = M.prototype; T.MeshStandardMaterial = W;
  }
  /* chỉ giữ ít lì xì rơi; sao, hoa, đồng xu emoji đã bỏ (cánh hoa anh đào 3D vẫn rơi trong cảnh) */
  for (var i = 0; i < 10; i++) {
    var s = document.createElement('i'); s.className = 'pt lx';
    s.style.cssText = 'left:' + Math.random() * 100 + 'vw;animation-duration:' + (7 + Math.random() * 9) + 's;animation-delay:-' + Math.random() * 12 + 's;font-size:' + (12 + Math.random() * 16) + 'px';
    document.body.appendChild(s);
  }
})();
