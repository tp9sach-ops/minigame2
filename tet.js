/* Giao diện TẾT: đổi màu sàn 3D (phải nạp TRƯỚC game.js) + hoa mai / lì xì rơi. */
(function () {
  var T = window.THREE;
  if (T && T.MeshStandardMaterial) {
    var M = T.MeshStandardMaterial;
    var W = function (p) { if (p && p.color === 0x0a2e21) p.color = 0x3a0a10; return new M(p); };
    W.prototype = M.prototype; T.MeshStandardMaterial = W;
  }
  var E = ['🌼', 'LX', '✨', '🪙', 'LX'];
  for (var i = 0; i < 26; i++) {
    var s = document.createElement('i'); s.className = 'pt' + (E[i % E.length] === 'LX' ? ' lx' : ''); if (E[i % E.length] !== 'LX') s.textContent = E[i % E.length];
    s.style.cssText = 'left:' + Math.random() * 100 + 'vw;animation-duration:' + (7 + Math.random() * 9) + 's;animation-delay:-' + Math.random() * 12 + 's;font-size:' + (12 + Math.random() * 16) + 'px';
    document.body.appendChild(s);
  }
})();
