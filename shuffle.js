/* Tay cọp không chìm vào thân: nghiêng ít + lùi thân ra sau (paws.js đọc window.__T). */
window.__T = window.__T || { lean: .22, dz: .1, head: 1.3 };
/* Nối tay hổ (paws.js) vào game.js bằng tìm-và-thay lúc chạy. Hụt một chỗ thì chạy game.js gốc. */
/* Nút BẮT ĐẦU TRÁO: vào bàn cọp đứng yên, nắp đang đậy; bấm nút cọp mới mở nắp, đậy lại và tráo luôn. */
window.HTReady = function () {
  return new Promise(function (ok) {
    var d = document.createElement('div'); d.className = 'card'; d.style.zIndex = 8;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'BẮT ĐẦU TRÁO';
    d.appendChild(b); document.body.appendChild(d);
    b.addEventListener('click', function () { d.remove(); ok(); }, { once: true });
  });
};
/* NẮP LUÔN NẰM TRÊN CÙNG: nắp, dĩa, quà ở cảnh riêng, vẽ sau cọp → thân, áo, tay không che nắp. */
window.HTTopScene = function (TH, S) {
  var top = new TH.Scene();
  S.children.forEach(function (c) { if (c.isLight) top.add(c.clone()); });
  var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 12, 32, 32, 32);
  g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  var geo = new TH.PlaneGeometry(2.6, 2.6), mat = new TH.MeshBasicMaterial({ map: new TH.CanvasTexture(c), transparent: true, depthWrite: false });
  top.userData.shadow = function (slot) { var m = new TH.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = .01; slot.add(m); };
  return top;
};
window.HTTopRender = function (R, S, cam) { var t = S.userData.top; if (!t) return; R.autoClear = false; R.clearDepth(); R.render(t, cam); R.autoClear = true; };
(function () {
  var SRC = 'game.js?v=6';
  var P = [
    ['{ p: [[-1.2, 2.5], [1.2, 2.5], [-1.2, .15], [1.2, .15], [0, -2.2]], tw: 5.8, z0: -3.4, z1: 4.0, hw: 2.9, hh: 5.4 }', '{ p: [[-2.72, .05], [-1.36, -.07], [0, -.11], [1.36, -.07], [2.72, .05]], tw: 7.4, z0: -.5, z1: 1.45, hw: 3.5, hh: 5.2 }'],
    ['{ p: [[-3.9, .3], [-1.95, .3], [0, .3], [1.95, .3], [3.9, .3]], tw: 11.6, z0: -1.9, z1: 2.1, hw: 4.9, hh: 3.7 }', '{ p: [[-2.8, .05], [-1.4, -.1], [0, -.15], [1.4, -.1], [2.8, .05]], tw: 8.4, z0: -.5, z1: 1.45, hw: 4.2, hh: 5.6 }'],
    ['A.g.position.set(pa.x + dx * e + nx * h * sn, .25 * sn, pa.z + dz * e + nz * h * sn); B.g.position.set(pb.x - dx * e - nx * h * sn, .25 * sn, pb.z - dz * e - nz * h * sn);',
      'A.g.position.set(pa.x + dx * e, .2 * sn, pa.z + dz * e + 1.1 * sn); B.g.position.set(pb.x - dx * e, .2 * sn, pb.z - dz * e - .4 * sn);'],
    ['map: prizeTex(p), transparent: true,', 'map: prizeTex(p), toneMapped: false, transparent: true,'],
    ['s.scale.set(1.15, 1.15, 1); s.position.y = .66;', 's.scale.set(1.7, 1.7, 1); s.position.y = .9;'],
    ['tgt.set(0, .5, zc - .2);', 'tgt.set(0, asp < 1.1 ? 1.3 : 2.05, zc - .4);'],
    ['S.add(tg.g); } catch', 'tg.g.scale.setScalar(1.9); S.add(tg.g); } catch'],
    ['g.add(s.sprite); S.add(g); return s;', 'g.add(s.sprite); g.scale.setScalar(.57); var top = S.userData.top || (S.userData.top = window.HTTopScene(TH, S)); top.userData.shadow(g); top.add(g); return s;'],
    ['msg(\'Cọp mở nắp – ghi nhớ quà thật kỹ!\'); setTiger({ cheer: .85, wave: 0, k: 0 }); hop = true; await liftAll(1); chime();',
      'setTiger({ cheer: 0, wave: 0, k: 0 }); hop = false; msg(\'Sẵn sàng chưa? Nhìn cho kỹ nha!\', true); await window.HTReady(); msg(\'Cọp mở nắp – ghi nhớ quà thật kỹ!\'); await window.HTPaw.open(); chime();'],
    ['await sleep(2800); msg(\'Cọp đậy nắp lại…\');', 'await window.HTPaw.release(); await sleep(1600); msg(\'Cọp đậy nắp lại…\');'],
    ['await liftAll(0); await sleep(350);', 'await window.HTPaw.cover(); await sleep(250);'],
    ['var steps = LG.plan(5, cfg.swaps || 16, 1.0, .24);', 'var steps = window.HTPaw.plan(LG, cfg.swaps || 16);'],
    ['setTiger({ k: .25 + .7 * (1 - (st.dur - .24) / .76), lean: .12,', 'setTiger({ k: 0, lean: .12,'],
    ['await Promise.all(st.pairs.map(function (p) { return swapPair(p[0], p[1], st.dur); }));', 'await window.HTPaw.grab(st.pairs[0], st.dur); await swapPair(st.pairs[0][0], st.pairs[0][1], st.dur);'],
    ['swapping = false; race.pause(); if (!muted) play(bgm);', 'swapping = false; window.HTPaw.release();'],
    ['var chosen = await new Promise(function (r) { pickRes = r; });',
      'msg(\'Bạn có 5 giây – chọn nắp chính xác!\', true); var chosen = await window.HTCount(new Promise(function (r) { pickRes = r; }), function () { pickRes = null; return (chosenSlot = slots[Math.floor(Math.random() * 5)]); }, tone); race.pause(); if (!muted) play(bgm);'],
    ['tigerFrame(dt); R.render(S, cam);', 'tigerFrame(dt); window.HTPaw.frame(dt); if (window.HTTet) window.HTTet.frame(dt, tm); if (!(window.HTIntro && window.HTIntro.render(dt))) { R.render(S, cam); window.HTTopRender(R, S, cam); } if (window.HTSnap) window.HTSnap();'],
    ['👆 CHỌN 1 NẮP ĐẬY BẤT KỲ!', 'CHỌN 1 NẮP ĐẬY BẤT KỲ!'],
    ['🐯 BẮT ĐẦU CHƠI', 'BẮT ĐẦU CHƠI'],
    ['window.HTFlow.begin(info); run(info);', 'window.HTFlow.begin(info); ip.then(function () { return window.__gameReady; }).then(function () { run(info); });'],
    ['try { if (!cfgOk) await loadCfg(); var info = await API.call(\'play\', {}); } catch (e) { er.textContent = e.message; busy = false; go.disabled = false; return; }',
     '$(\'panel\').hidden = true; msg(\'\'); try { race.preload = \'auto\'; race.load(); } catch (e) {} var ip = window.HTIntro ? window.HTIntro.play() : Promise.resolve(); try { if (!cfgOk) await loadCfg(); var info = await API.call(\'play\', {}); } catch (e) { er.textContent = e.message; busy = false; go.disabled = false; $(\'panel\').hidden = false; return; }'],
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
