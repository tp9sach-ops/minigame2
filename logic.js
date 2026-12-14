/* Logic thuần (không phụ thuộc giao diện): bốc thăm theo tỷ lệ, lịch tráo nắp, đổi quà ngầm. Dùng chung cho game, api.js (chế độ thử) và tests/. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(root); else root.HTLogic = f(root); })(typeof self !== 'undefined' ? self : this, function (root) {
  function rnd() {
    var c = root.crypto || (typeof require === 'function' ? require('crypto').webcrypto : null);
    if (c && c.getRandomValues) { var a = new Uint32Array(1); c.getRandomValues(a); return a[0] / 4294967296; }
    return Math.random();
  }
  /* Quà còn trong kho (s = -1: không giới hạn, s = 0: hết) → trọng số = w (tỷ lệ admin nhập). Trả về chỉ số quà, -1 nếu không còn quà nào. */
  function weights(prizes) { return prizes.map(function (p) { var w = Math.max(0, +p.w || 0); return (+p.s === 0) ? 0 : w; }); }
  function draw(prizes, r) {
    var ws = weights(prizes), sum = ws.reduce(function (a, b) { return a + b; }, 0);
    if (sum <= 0) return -1;
    var x = (r === undefined ? rnd() : r) * sum, i;
    for (i = 0; i < ws.length; i++) { x -= ws[i]; if (x < 0 && ws[i] > 0) return i; }
    for (i = ws.length - 1; i >= 0; i--) if (ws[i] > 0) return i;
    return -1;
  }
  function ri(n) { return Math.floor(rnd() * n); }
  /* Lịch tráo: mỗi bước = danh sách cặp [a,b] (chỉ số VỊ TRÍ) tráo cùng lúc + thời lượng (giây). Chậm → nhanh; cuối cuộc tráo 2 cặp rời nhau cùng lúc. */
  function plan(n, count, t0, t1) {
    t0 = t0 || 1.0; t1 = t1 || 0.24; var steps = [], last = '', k, a, b, c, d, tries;
    for (k = 0; k < count; k++) {
      var u = count > 1 ? k / (count - 1) : 1, dur = t0 + (t1 - t0) * Math.pow(u, 0.8), pairs = [], dbl = n >= 4 && k >= count - Math.min(5, Math.floor(count / 3));
      tries = 0;
      do { a = ri(n); b = ri(n); if (k < 3 && n > 2) { b = (a + 1) % n; } tries++; } while ((a === b || [Math.min(a, b), Math.max(a, b)].join() === last) && tries < 50);
      pairs.push([a, b]); last = [Math.min(a, b), Math.max(a, b)].join();
      if (dbl) {
        tries = 0;
        do { c = ri(n); d = ri(n); tries++; } while ((c === d || c === a || c === b || d === a || d === b) && tries < 60);
        if (c !== d && c !== a && c !== b && d !== a && d !== b) pairs.push([c, d]);
      }
      steps.push({ pairs: pairs, dur: dur });
    }
    return steps;
  }
  /* Đổi quà ngầm dưới nắp: under[slot] = chỉ số quà đang nằm dưới nắp đó. Trả về chỉ số nắp cần hoán đổi với nắp khách chọn (hoặc -1 nếu đã đúng). */
  function rigSwap(under, chosen, prize) {
    if (under[chosen] === prize) return -1;
    for (var i = 0; i < under.length; i++) if (under[i] === prize) return i;
    return -1;
  }
  return { draw: draw, plan: plan, rigSwap: rigSwap, weights: weights };
});
