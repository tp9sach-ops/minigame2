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
    for (i = 0; i < n; i++) {
      var s = words[i].normalize('NFC'), sz = 62, w;
      x.font = '800 ' + sz + 'px ' + FAM; w = x.measureText(s).width;
      if (w > W - 64) { sz = Math.floor(sz * (W - 64) / w); x.font = '800 ' + sz + 'px ' + FAM; }
      x.fillStyle = '#ffd84a'; x.fillText(s, W / 2, 50 + (i + .5) * (H - 100) / n);
    }
    x.shadowBlur = 0; tex.needsUpdate = true;
  }
  D.build = function () {
    var r = build.apply(D, arguments);
    try {
      var ps = [];
      S0.traverse(function (o) { var gp = o.geometry && o.geometry.parameters; if (o.isMesh && gp && gp.width === .95 && gp.height === 3.4 && o.material && o.material.map && o.material.map.image) ps.push(o); });
      ps.sort(function (a, b) { return a.parent.position.x - b.parent.position.x; });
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
