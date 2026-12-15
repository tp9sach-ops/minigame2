/* Tay cọp không chìm vào thân: nghiêng ít + lùi thân ra sau (paws.js đọc window.__T). */
window.__T = window.__T || { lean: .4, dz: .3 };
/* Nối tay hổ (paws.js) vào game.js bằng tìm-và-thay lúc chạy. Hụt một chỗ thì chạy game.js gốc. */
/* Nút BẮT ĐẦU TRÁO: cọp mở nắp xong thì chờ người chơi nhìn kỹ quà, bấm nút mới đậy nắp và tráo. */
window.HTReady = function () {
  return new Promise(function (ok) {
    var d = document.createElement('div'); d.className = 'card'; d.style.zIndex = 8;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'BẮT ĐẦU TRÁO';
    d.appendChild(b); document.body.appendChild(d);
    b.addEventListener('click', function () { d.remove(); ok(); }, { once: true });
  });
};
(function () {
  var SRC = 'game.js?v=6';
  var P = [
    ['{ p: [[-1.2, 2.5], [1.2, 2.5], [-1.2, .15], [1.2, .15], [0, -2.2]], tw: 5.8, z0: -3.4, z1: 4.0, hw: 2.9, hh: 5.4 }', '{ p: [[-2.6, -.4], [-1.3, -.55], [0, -.6], [1.3, -.55], [2.6, -.4]], tw: 7.4, z0: -.95, z1: 1.3, hw: 3.5, hh: 5.2 }'],
    ['{ p: [[-3.9, .3], [-1.95, .3], [0, .3], [1.95, .3], [3.9, .3]], tw: 11.6, z0: -1.9, z1: 2.1, hw: 4.9, hh: 3.7 }', '{ p: [[-2.8, -.4], [-1.4, -.55], [0, -.6], [1.4, -.55], [2.8, -.4]], tw: 8.4, z0: -.95, z1: 1.3, hw: 4.2, hh: 5.6 }'],
    ['h = Math.min(1.3, .5 + L * .2);', 'h = .5;'],
    ['map: prizeTex(p), transparent: true,', 'map: prizeTex(p), toneMapped: false, transparent: true,'],
    ['s.scale.set(1.15, 1.15, 1); s.position.y = .66;', 's.scale.set(1.7, 1.7, 1); s.position.y = .9;'],
    ['tgt.set(0, .5, zc - .2);', 'tgt.set(0, asp < 1.1 ? 1.3 : 2.05, zc - .4);'],
    ['S.add(tg.g); } catch', 'tg.g.scale.setScalar(1.9); S.add(tg.g); } catch'],
    ['g.add(s.sprite); S.add(g); return s;', 'g.add(s.sprite); g.scale.setScalar(.62); S.add(g); return s;'],
    ['await sleep(2800); msg(\'Cọp đậy nắp lại…\');', 'msg(\'Nhìn kỹ từng quà – sẵn sàng thì bấm nút!\', true); await window.HTReady(); msg(\'Cọp đậy nắp lại…\');'],
    ['await liftAll(0); await sleep(350);', 'await window.HTPaw.cover(); await sleep(250);'],
    ['var steps = LG.plan(5, cfg.swaps || 16, 1.0, .24);', 'var steps = window.HTPaw.plan(LG, cfg.swaps || 16);'],
    ['setTiger({ k: .25 + .7 * (1 - (st.dur - .24) / .76), lean: .12,', 'setTiger({ k: 0, lean: .12,'],
    ['await Promise.all(st.pairs.map(function (p) { return swapPair(p[0], p[1], st.dur); }));', 'await window.HTPaw.grab(st.pairs[0], st.dur); await swapPair(st.pairs[0][0], st.pairs[0][1], st.dur);'],
    ['swapping = false; race.pause();', 'swapping = false; window.HTPaw.release(); race.pause();'],
    ['tigerFrame(dt); R.render(S, cam);', 'tigerFrame(dt); window.HTPaw.frame(dt); if (window.HTTet) window.HTTet.frame(dt, tm); if (!(window.HTIntro && window.HTIntro.render(dt))) R.render(S, cam); if (window.HTSnap) window.HTSnap();'],
    ['👆 CHỌN 1 NẮP ĐẬY BẤT KỲ!', 'CHỌN 1 NẮP ĐẬY BẤT KỲ!'],
    ['🐯 BẮT ĐẦU CHƠI', 'BẮT ĐẦU CHƠI'],
    ['window.HTFlow.begin(info); run(info);', 'window.HTFlow.begin(info); (window.HTIntro ? window.HTIntro.play() : Promise.resolve()).then(function () { run(info); });'],
    ['R.toneMappingExposure = 1.15;', 'R.toneMappingExposure = .98;'],
    ['0x1a3a2e, .85)', '0x1a3a2e, .65)'],
    ['snow(); requestAnimationFrame(frame);', 'window.HTPaw.init({ TH: TH, S: S, slots: slots, slotAt: slotAt, tiger: function () { return tg; } }); if (window.HTTet) window.HTTet.init({ TH: TH, S: S, R: R, cam: cam, floor: floor, tiger: function () { return tg; } }); if (window.HTIntro) window.HTIntro.init({ TH: TH, S: S, R: R, cam: cam, tgt: tgt, tiger: function () { return tg; } }); snow(); requestAnimationFrame(frame);']
  ];
  var go = document.getElementById('go'), ld = document.getElementById('ld'), t0 = Date.now();
  var wd = setInterval(function () { if (/BẮT/.test(go.textContent) || window.HTIntroReady || Date.now() - t0 > 40000) { clearInterval(wd); if (ld) { ld.classList.add('out'); setTimeout(function () { ld.remove(); }, 500); } } }, 120);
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
