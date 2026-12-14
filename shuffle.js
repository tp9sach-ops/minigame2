/* Nối tay hổ (paws.js) vào game.js bằng tìm-và-thay lúc chạy. Hụt một chỗ thì chạy game.js gốc. */
(function () {
  var SRC = 'game.js?v=2';
  var P = [
    ['await liftAll(0); await sleep(350);', 'await window.HTPaw.cover(); await sleep(250);'],
    ['var steps = LG.plan(5, cfg.swaps || 16, 1.0, .24);', 'var steps = window.HTPaw.plan(LG, cfg.swaps || 16);'],
    ['setTiger({ k: .25 + .7 * (1 - (st.dur - .24) / .76), lean: .12,', 'setTiger({ k: 0, lean: .12,'],
    ['await Promise.all(st.pairs.map(function (p) { return swapPair(p[0], p[1], st.dur); }));', 'await window.HTPaw.grab(st.pairs[0], st.dur); await swapPair(st.pairs[0][0], st.pairs[0][1], st.dur);'],
    ['swapping = false; race.pause();', 'swapping = false; window.HTPaw.release(); race.pause();'],
    ['tigerFrame(dt); R.render(S, cam);', 'tigerFrame(dt); window.HTPaw.frame(dt); R.render(S, cam);'],
    ['snow(); requestAnimationFrame(frame);', 'window.HTPaw.init({ TH: TH, S: S, slots: slots, slotAt: slotAt, tiger: function () { return tg; } }); snow(); requestAnimationFrame(frame);']
  ];
  var go = document.getElementById('go');
  go.disabled = true; go.textContent = 'Đang tải cọp…';
  function enter() { var g = document.getElementById('gate'); if (g) g.click(); }
  function plain() { var e = document.createElement('script'); e.src = SRC; e.onload = enter; document.body.appendChild(e); }
  fetch(SRC).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (s) {
    var ok = !!window.HTPaw;
    P.forEach(function (q) { if (s.indexOf(q[0]) < 0) ok = false; else s = s.split(q[0]).join(q[1]); });
    if (!ok) { console.warn('Không nối được tay hổ, chạy game gốc'); return plain(); }
    var e = document.createElement('script'); e.textContent = s + '\n//# sourceURL=game.js'; document.body.appendChild(e); enter();
  }).catch(plain);
})();
