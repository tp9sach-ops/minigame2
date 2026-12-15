/* Sửa chữ câu đối: vẽ lại bằng phông HTTitle (đã nhúng sẵn trong repo, đủ dấu tiếng Việt) thay vì Playfair Display
   chưa được tải nên dấu bị lệch (VỀ → VÊ`, ĐẾN → ĐÊ´N). Nạp SAU deco.js, TRƯỚC tet3d.js. Hỏng thì giữ câu đối cũ. */
(function () {
  var D = window.HTDeco; if (!D) return;
  var S0 = null, init = D.init, build = D.build;
  var WORDS = [['XUÂN', 'VỀ', 'PHÚC', 'LỘC', 'ĐẦY', 'NHÀ'], ['TẾT', 'ĐẾN', 'AN', 'KHANG', 'THỊNH', 'VƯỢNG']];
  var FAM = '"HTTitle","Be Vietnam Pro","Noto Sans",Arial,sans-serif';
  D.init = function (th, sc) { S0 = sc; return init.apply(D, arguments); };
  function paint(tex, words) {
    var c = tex.image, x = c.getContext('2d'), W = c.width, H = c.height, n = words.length, i, g = x.createLinearGradient(0, 0, W, 0);
    x.shadowColor = 'rgba(0,0,0,0)'; x.shadowBlur = 0; x.clearRect(0, 0, W, H);
    g.addColorStop(0, '#c8101f'); g.addColorStop(.5, '#e0182e'); g.addColorStop(1, '#b30d1c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#f6c21a'; x.lineWidth = 7; x.strokeRect(8, 8, W - 16, H - 16); x.lineWidth = 2; x.strokeRect(20, 20, W - 40, H - 40);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(80,0,0,.6)'; x.shadowBlur = 4;
    /* mọi chữ CÙNG MỘT cỡ: lấy cỡ vừa với từ dài nhất (trước đây mỗi từ tự co khác nhau nên chữ to nhỏ lộn xộn) */
    var ws = words.map(function (w) { return w.normalize('NFC'); }), base = 60, mw = 0, sz;
    x.font = '800 ' + base + 'px ' + FAM;
    ws.forEach(function (t) { mw = Math.max(mw, x.measureText(t).width); });
    sz = mw > W - 56 ? Math.floor(base * (W - 56) / mw) : base;
    x.font = '800 ' + sz + 'px ' + FAM; x.fillStyle = '#ffd84a';
    for (i = 0; i < n; i++) x.fillText(ws[i], W / 2, 50 + (i + .5) * (H - 100) / n);
    x.shadowBlur = 0; tex.needsUpdate = true;
  }
  D.build = function () {
    var r = build.apply(D, arguments);
    try {
      var ps = [];
      S0.traverse(function (o) { var gp = o.geometry && o.geometry.parameters; if (o.isMesh && gp && gp.width === .95 && gp.height === 3.4 && o.material && o.material.map && o.material.map.image) ps.push(o); });
      ps.sort(function (a, b) { return a.parent.position.x - b.parent.position.x; });
      /* câu đối luôn vẽ trên cùng: cây mai/quất không che mất chữ cuối (VƯỢNG) */
      ps.forEach(function (o) { o.material.depthTest = false; o.renderOrder = 8; o.material.needsUpdate = true; });
      var go = function () { ps.forEach(function (o, i) { if (WORDS[i]) paint(o.material.map, WORDS[i]); }); };
      go();
      if (document.fonts && document.fonts.load) {
        var all = WORDS[0].concat(WORDS[1]).join(' ');
        Promise.all([document.fonts.load('800 62px HTTitle', all), document.fonts.load('800 62px HTTitle', 'ÂÊĐƠƯỀỆẦẾỊỢỘ')]).then(go, go);
      }
    } catch (e) { console.warn('Không sửa được chữ câu đối', e); }
    return r;
  };
})();
