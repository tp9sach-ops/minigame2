/* HỔ TRÁO LY – cảnh 3D (Three.js r128). Cọp 3D có xương + logo lấy từ game Đua Cọp (tiger/*), nạp theo HTL.ROOTS (bản chép trong repo trước, thiếu thì lấy từ luutru/GitHub Pages – chỉ đọc). */
(function () {
  'use strict';
  var C = window.HTL, API = window.HTAPI, LG = window.HTLogic, TH = window.THREE;
  var $ = function (i) { return document.getElementById(i); };
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  if (!TH) { $('er').textContent = 'Không tải được thư viện 3D, vui lòng kiểm tra mạng.'; $('panel').hidden = false; return; }

  /* ---------- nạp tài nguyên cọp (thử lần lượt từng gốc) ---------- */
  function withRoots(fn) { return C.ROOTS.reduce(function (p, r) { return p.catch(function () { return fn(r); }); }, Promise.reject()); }
  function loadJS(u) { return new Promise(function (ok, bad) { var e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = function () { e.remove(); bad(new Error(u)); }; document.head.appendChild(e); }); }
  var TXA = 'var t = new TH.Texture(getLogoImg(function () { t.needsUpdate = true; }));', TXB = 'var t = new TH.Texture(); t.image = getLogoImg(function () { t.needsUpdate = true; });';
  var tigerP = withRoots(function (r) { return loadJS(r + 'tiger/tiger-rig.js'); })
    .then(function () { return withRoots(function (r) { return loadJS(r + 'tiger/tiger-runtime.js'); }); })
    .then(function () { return withRoots(function (r) { return loadJS(r + 'logo-data.js'); }).catch(function () {}); })
    .then(function () { return withRoots(function (r) { return fetch(r + 'tiger/tiger-extras.js').then(function (x) { if (!x.ok) throw 0; return x.text(); }).then(function (s) { var e = document.createElement('script'); e.text = s.split(TXA).join(TXB) + '\n//# sourceURL=tiger-extras.js'; document.head.appendChild(e); }); }); })
    .then(function () { return withRoots(function (r) { return window.TR.load(r + 'tiger/'); }); })
    .then(function () { return true; }, function (e) { try { console.warn('Chưa nạp được cọp 3D, dùng cọp dự phòng', e); } catch (_) {} return false; });

  /* ---------- nhạc ---------- */
  var muted = false;
  function mkAudio(rel, vol) { var a = new Audio(), i = 0; a.loop = true; a.volume = vol; a.preload = 'auto'; function set() { a.src = C.ROOTS[i] + rel; } a.onerror = function () { if (++i < C.ROOTS.length) set(); }; set(); return a; }
  var bgm = mkAudio('nhac-tet-2.mp3', .5), race = mkAudio('nhac-tet-1.mp3', .7); /* chờ = Về Quê Đón Tết · lúc cọp tráo = Nghe Là Thấy Tết */
  function play(a) { try { var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  var AC = null;
  function tone(f, d, type, vol, when) {
    if (muted) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (when || 0);
      o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(vol || .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02); } catch (e) {}
  }
  function chime() { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .35, 'sine', .09, i * .09); }); }

  /* ---------- cảnh ---------- */
  var cv = $('cv'), R = new TH.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = TH.PCFSoftShadowMap; R.toneMapping = TH.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
  var S = new TH.Scene(), cam = new TH.PerspectiveCamera(38, 1, .1, 200), tgt = new TH.Vector3(0, .5, .2);
  S.add(new TH.HemisphereLight(0xfff1d6, 0x1a3a2e, .85));
  var key = new TH.DirectionalLight(0xfff0d0, 1.5); key.position.set(4, 10, 8); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  var sc = key.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -9; sc.near = 1; sc.far = 40; key.shadow.bias = -.0004; S.add(key);
  var rim = new TH.DirectionalLight(0x7fb8ff, .8); rim.position.set(-6, 6, -8); S.add(rim);
  var warm = new TH.PointLight(0xffb060, .7, 30); warm.position.set(0, 5, 4); S.add(warm);

  var ENV = null;
  try {
    var ec = document.createElement('canvas'); ec.width = 512; ec.height = 256; var ex = ec.getContext('2d'), eg = ex.createLinearGradient(0, 0, 0, 256);
    eg.addColorStop(0, '#cfe6ff'); eg.addColorStop(.45, '#fff3dc'); eg.addColorStop(.5, '#6d7f78'); eg.addColorStop(1, '#10241c'); ex.fillStyle = eg; ex.fillRect(0, 0, 512, 256);
    ex.fillStyle = 'rgba(255,255,255,.95)'; ex.fillRect(70, 40, 90, 40); ex.fillRect(300, 30, 120, 36); ex.fillStyle = 'rgba(255,190,110,.9)'; ex.fillRect(200, 70, 60, 26);
    var et = new TH.CanvasTexture(ec); et.mapping = TH.EquirectangularReflectionMapping; var pm = new TH.PMREMGenerator(R); ENV = pm.fromEquirectangular(et).texture; pm.dispose(); et.dispose();
  } catch (e) { ENV = null; }
  function metal(c) { return ENV ? new TH.MeshStandardMaterial({ color: c, metalness: 1, roughness: .16, envMap: ENV, envMapIntensity: 1.1 }) : new TH.MeshPhongMaterial({ color: c, specular: 0xffffff, shininess: 140 }); }

  /* bàn + sàn */
  function clothTex() { var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 20, 128, 128, 190); g.addColorStop(0, '#d8243d'); g.addColorStop(1, '#8c0f24'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(255,255,255,.06)'; for (var i = 0; i < 256; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } return new TH.CanvasTexture(c); }
  var tableTop = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshStandardMaterial({ map: clothTex(), roughness: .9 })); tableTop.rotation.x = -Math.PI / 2; tableTop.position.y = .002; tableTop.receiveShadow = true; S.add(tableTop);
  var tableBody = new TH.Mesh(new TH.BoxGeometry(1, 1.4, 1), new TH.MeshStandardMaterial({ color: 0x7a0c1f, roughness: .95 })); tableBody.position.y = -.7; S.add(tableBody);
  var trim = new TH.Mesh(new TH.BoxGeometry(1, .08, 1), new TH.MeshStandardMaterial({ color: 0xffc83a, roughness: .35, metalness: .6 })); trim.position.y = -.04; S.add(trim);
  var floor = new TH.Mesh(new TH.PlaneGeometry(80, 80), new TH.MeshStandardMaterial({ color: 0x0a2e21, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.4; floor.receiveShadow = true; S.add(floor);

  /* ---------- nắp + dĩa + quà ---------- */
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function prizeTex(p) {
    var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'), t = new TH.CanvasTexture(c);
    function paint(img) {
      x.clearRect(0, 0, 256, 256);
      if (img && img.naturalWidth) { var s = Math.min(236 / img.naturalWidth, 176 / img.naturalHeight); x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 14; x.shadowOffsetY = 8; x.drawImage(img, 128 - img.naturalWidth * s / 2, 98 - img.naturalHeight * s / 2, img.naturalWidth * s, img.naturalHeight * s); x.restore();
        x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 6; rr(x, 22, 196, 212, 48, 24); x.fillStyle = '#ffd54a'; x.fill(); x.restore(); x.fillStyle = '#7a0a1c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 26px "Be Vietnam Pro",system-ui,sans-serif'; x.fillText(String(p.n || '').slice(0, 18), 128, 221); t.needsUpdate = true; return; }
      rr(x, 10, 10, 236, 236, 34); x.fillStyle = '#fffaf0'; x.fill(); x.lineWidth = 8; x.strokeStyle = '#ffb300'; x.stroke();
      { x.font = '104px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(p.e || '🎁', 128, 96); }
      x.fillStyle = '#7a0a1c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 28px "Be Vietnam Pro",system-ui,sans-serif';
      var w = String(p.n || '').split(/\s+/), l1 = '', l2 = '', i; for (i = 0; i < w.length; i++) { if (x.measureText((l1 + ' ' + w[i]).trim()).width < 205 && !l2) l1 = (l1 + ' ' + w[i]).trim(); else l2 = (l2 + ' ' + w[i]).trim(); }
      if (l2) { x.fillText(l1, 128, 188); x.fillText(l2, 128, 222); } else x.fillText(l1, 128, 205);
      t.needsUpdate = true;
    }
    paint(null); if (p.i) { var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { paint(im); }; im.src = p.i; } return t;
  }
  function mkSprite(p) { var s = new TH.Sprite(new TH.SpriteMaterial({ map: prizeTex(p), transparent: true, depthWrite: false })); s.scale.set(1.15, 1.15, 1); s.position.y = .66; s.material.opacity = 0; return s; }
  var pickables = [], slots = [];
  var plateMat = metal(0xe9edf0);
  function mkSlot(i) {
    var g = new TH.Group(), lift = new TH.Group(), mat = metal(0xdfe4e8), s = { id: i, idx: i, g: g, lift: lift, mat: mat, lv: 0, lt: 0, dim: 1, prizeIdx: i, sprite: null };
    var plate = new TH.Mesh(new TH.CylinderGeometry(1.08, .98, .06, 48), plateMat); plate.position.y = .03; plate.receiveShadow = true; plate.castShadow = true; g.add(plate);
    var dish = new TH.Mesh(new TH.TorusGeometry(.78, .03, 10, 48), plateMat); dish.rotation.x = Math.PI / 2; dish.position.y = .065; g.add(dish);
    var dome = new TH.Mesh(new TH.SphereGeometry(.84, 48, 28, 0, Math.PI * 2, 0, Math.PI / 2), mat); dome.scale.y = .9; dome.castShadow = true;
    var rm = new TH.Mesh(new TH.TorusGeometry(.85, .045, 12, 48), mat); rm.rotation.x = Math.PI / 2; rm.position.y = .012;
    var stem = new TH.Mesh(new TH.CylinderGeometry(.05, .07, .14, 16), mat); stem.position.y = .8;
    var knob = new TH.Mesh(new TH.SphereGeometry(.13, 20, 14), mat); knob.scale.y = .8; knob.position.y = .93;
    lift.add(dome, rm, stem, knob); lift.position.y = .06; g.add(lift);
    var hit = new TH.Mesh(new TH.CylinderGeometry(1.05, 1.05, 1.5, 12), new TH.MeshBasicMaterial({ visible: false })); hit.position.y = .75; hit.userData.slot = s; g.add(hit); pickables.push(hit);
    s.sprite = mkSprite({ n: '', e: '🎁' }); g.add(s.sprite); S.add(g); return s;
  }
  for (var si = 0; si < 5; si++) slots.push(mkSlot(si));
  function slotAt(idx) { return slots.filter(function (s) { return s.idx === idx; })[0]; }

  /* ---------- cọp ---------- */
  var tg = null, fb = null, TZ = -3, ph = 0, tm = 0;
  var TP = { k: 0, wave: 0, cheer: 0, lean: 0, look: 0 }, TT = { k: 0, wave: 0, cheer: 0, lean: 0, look: 0 }, hop = false;
  function setTiger(o) { for (var k in o) { if (k === 'hop') hop = o[k]; else TT[k] = o[k]; } }
  function fallbackTiger() {
    var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'); x.font = '200px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🐯', 128, 140);
    fb = new TH.Sprite(new TH.SpriteMaterial({ map: new TH.CanvasTexture(c), transparent: true })); fb.scale.set(3.4, 3.4, 1); fb.position.set(0, 1.2, TZ); S.add(fb);
  }
  function tigerFrame(dt) {
    var a = 1 - Math.exp(-dt * 6), k; for (k in TT) TP[k] += (TT[k] - TP[k]) * a;
    if (tg && window.TigerRig) {
      var Rg = window.TigerRig, s = Math.abs(Math.sin(tm * 6)), jh = hop ? s * .7 / Rg.K * TP.cheer : 0, air = hop ? Math.min(1, s * 2.4) * TP.cheer : 0;
      ph += dt * (2.8 + 9.4 * Math.min(1.3, TP.k)) * (TP.k > .03 ? 1 : 0);
      var pz = Rg.solve({ ph: ph, k: TP.k, t: tm, wave: TP.wave, cheer: TP.cheer, jump: jh, air: air, lean: TP.lean, look: TP.look });
      window.TR.apply(tg, pz); if (window.TR.tail) window.TR.tail(tg, tm, TP.k, ph);
    } else if (fb) fb.position.y = 1.2 + Math.abs(Math.sin(tm * (2 + TP.k * 6))) * (.1 + .3 * TP.cheer);
  }

  /* ---------- bố cục (ngang: 1 hàng; dọc: 3 hàng 2-2-1 cho vừa màn hình điện thoại) ---------- */
  var POS = [], LAY = null;
  function layout(asp) {
    return asp < 1.1 ? { p: [[-1.2, 2.5], [1.2, 2.5], [-1.2, .15], [1.2, .15], [0, -2.2]], tw: 5.8, z0: -3.4, z1: 4.0, hw: 2.9, hh: 5.4 }
      : { p: [[-3.9, .3], [-1.95, .3], [0, .3], [1.95, .3], [3.9, .3]], tw: 11.6, z0: -1.9, z1: 2.1, hw: 4.9, hh: 3.7 };
  }
  var swapping = false;
  function applyLayout() {
    var asp = innerWidth / innerHeight; LAY = layout(asp); POS = LAY.p.map(function (q) { return new TH.Vector3(q[0], 0, q[1]); });
    var d = LAY.z1 - LAY.z0, zc = (LAY.z0 + LAY.z1) / 2;
    tableTop.scale.set(LAY.tw, d, 1); tableTop.position.z = zc; tableBody.scale.set(LAY.tw, 1, d); tableBody.position.z = zc; trim.scale.set(LAY.tw + .12, 1, d + .12); trim.position.z = zc;
    TZ = LAY.z0 - .5; if (tg) tg.g.position.z = TZ; if (fb) fb.position.z = TZ;
    if (!swapping) slots.forEach(function (s) { s.g.position.copy(POS[s.idx]); });
    var tv = Math.tan(TH.MathUtils.degToRad(cam.fov / 2)), th = tv * asp, dist = Math.max((LAY.hw + .9) / th, LAY.hh / tv), pitch = .5;
    tgt.set(0, .5, zc - .2); cam.position.set(0, tgt.y + dist * Math.sin(pitch), tgt.z + dist * Math.cos(pitch)); cam.lookAt(tgt);
  }
  function resize() { var w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); applyLayout(); }
  addEventListener('resize', resize); resize();

  /* ---------- tween + vòng lặp ---------- */
  var tweens = [], parts = [], last = performance.now(), phase = 'idle', hoverSlot = null;
  function tween(dur, fn) { return new Promise(function (res) { tweens.push({ t: 0, d: dur, fn: fn, res: res }); }); }
  function burst(pos) {
    var n = 200, g = new TH.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), v = [], cols = [[1, .82, .2], [1, .3, .35], [.4, 1, .6], [.5, .8, 1], [1, 1, 1]], i;
    for (i = 0; i < n; i++) { p[i * 3] = pos.x; p[i * 3 + 1] = pos.y; p[i * 3 + 2] = pos.z; var a = Math.random() * 6.283, u = 2 + Math.random() * 4.5, cc = cols[i % 5]; v.push([Math.cos(a) * u * .6, 3 + Math.random() * 5, Math.sin(a) * u * .6]); c[i * 3] = cc[0]; c[i * 3 + 1] = cc[1]; c[i * 3 + 2] = cc[2]; }
    g.setAttribute('position', new TH.BufferAttribute(p, 3)); g.setAttribute('color', new TH.BufferAttribute(c, 3));
    var pts = new TH.Points(g, new TH.PointsMaterial({ size: .17, vertexColors: true, transparent: true, depthWrite: false })); pts.frustumCulled = false; S.add(pts); parts.push({ pts: pts, v: v, t: 0 });
  }
  function frame(now) {
    requestAnimationFrame(frame); var dt = Math.min(.05, (now - last) / 1000); last = now; tm += dt;
    for (var i = tweens.length - 1; i >= 0; i--) { var w = tweens[i]; w.t += dt; var u = Math.min(1, w.t / w.d); w.fn(u); if (u >= 1) { tweens.splice(i, 1); w.res(); } }
    var a = 1 - Math.exp(-dt * 8);
    slots.forEach(function (s, k) {
      s.lv += (s.lt - s.lv) * a; var bob = (phase === 'pick' && s !== chosenSlot) ? Math.sin(tm * 3 + k) * .05 : 0;
      s.lift.position.y = .06 + s.lv * 2.1 + Math.max(0, bob); s.lift.rotation.y = s.lv * .7;
      var o = clamp((s.lv - .25) / .3, 0, 1); s.sprite.material.opacity = o * s.dim; s.sprite.visible = o > .01;
      var hv = (hoverSlot === s && phase === 'pick') ? .45 : 0; if (s.mat.emissive) s.mat.emissive.setRGB(hv, hv * .7, 0);
    });
    for (i = parts.length - 1; i >= 0; i--) {
      var q = parts[i]; q.t += dt; var pa = q.pts.geometry.attributes.position, j; for (j = 0; j < q.v.length; j++) { q.v[j][1] -= 9 * dt; pa.array[j * 3] += q.v[j][0] * dt; pa.array[j * 3 + 1] += q.v[j][1] * dt; pa.array[j * 3 + 2] += q.v[j][2] * dt; }
      pa.needsUpdate = true; q.pts.material.opacity = clamp(1 - (q.t - 1.6) / 1.2, 0, 1); if (q.t > 2.9) { S.remove(q.pts); q.pts.geometry.dispose(); parts.splice(i, 1); }
    }
    tigerFrame(dt); R.render(S, cam);
  }

  /* ---------- luồng chơi ---------- */
  var cfg = { title: API.DEFC.title, swaps: API.DEFC.swaps, inv: true, prizes: API.DEFP.map(function (p) { return { n: p.n, e: p.e, i: '' }; }) }, cfgOk = false, chosenSlot = null, pickRes = null, busy = false;
  function msg(t, big) { var m = $('msg'); if (!t) { m.hidden = true; return; } m.hidden = false; m.textContent = t; m.className = 'msg' + (big ? ' big' : ''); }
  function setPrizes(pz) { slots.forEach(function (s, i) { var o = s.sprite; s.g.remove(o); o.material.map.dispose(); s.sprite = mkSprite(pz[i]); s.prizeIdx = i; s.g.add(s.sprite); s.dim = 1; }); }
  function loadCfg() { return API.call('cfg').then(function (c) { cfg = c; cfgOk = true; $('ttl').textContent = c.title || 'HỔ TRÁO LY'; document.title = (c.title || 'Hổ Tráo Ly') + ' – 9 Sạch'; setPrizes(c.prizes); }, function () { cfgOk = false; }); }
  function liftAll(v, only) { slots.forEach(function (s, i) { if (only && !only(s)) return; setTimeout(function () { s.lt = v; }, i * 90); }); return sleep(900 + 4 * 90); }
  function swapPair(a, b, dur) {
    var A = slotAt(a), B = slotAt(b), pa = POS[a].clone(), pb = POS[b].clone(), dx = pb.x - pa.x, dz = pb.z - pa.z, L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L, h = Math.min(1.3, .5 + L * .2);
    return tween(dur, function (u) {
      var e = u * u * (3 - 2 * u), sn = Math.sin(Math.PI * e);
      A.g.position.set(pa.x + dx * e + nx * h * sn, .25 * sn, pa.z + dz * e + nz * h * sn); B.g.position.set(pb.x - dx * e - nx * h * sn, .25 * sn, pb.z - dz * e - nz * h * sn);
    }).then(function () { A.idx = b; B.idx = a; A.g.position.copy(POS[A.idx]); B.g.position.copy(POS[B.idx]); });
  }
  async function run(info) {
    phase = 'show'; setPrizes(cfg.prizes); document.querySelector('.top').style.opacity = 1;
    msg('Cọp mở nắp – ghi nhớ quà thật kỹ!'); setTiger({ cheer: .85, wave: 0, k: 0 }); hop = true; await liftAll(1); chime();
    await sleep(2800); msg('Cọp đậy nắp lại…'); setTiger({ cheer: 0 }); hop = false; await liftAll(0); await sleep(350);
    bgm.pause(); race.currentTime = 0; if (!muted) play(race);
    msg('Cọp bắt đầu tráo – nhìn cho kỹ nha!'); phase = 'shuffle'; swapping = true; var steps = LG.plan(5, cfg.swaps || 16, 1.0, .24);
    for (var i = 0; i < steps.length; i++) {
      var st = steps[i], p0 = st.pairs[0], mx = (POS[p0[0]].x + POS[p0[1]].x) / 2;
      setTiger({ k: .25 + .7 * (1 - (st.dur - .24) / .76), lean: .12, look: clamp(mx * .12, -.55, .55) }); tone(260 + i * 22, .09, 'triangle', .07);
      if (i === 8) msg('Nhanh dần lên…'); if (i === steps.length - 6) msg('Cố lên – đừng chớp mắt!');
      await Promise.all(st.pairs.map(function (p) { return swapPair(p[0], p[1], st.dur); }));
    }
    swapping = false; race.pause(); if (!muted) play(bgm); setTiger({ k: 0, lean: 0, look: 0, wave: .7 });
    msg('👆 CHỌN 1 NẮP ĐẬY BẤT KỲ!', true); phase = 'pick'; chosenSlot = null;
    var chosen = await new Promise(function (r) { pickRes = r; });
    phase = 'reveal'; hoverSlot = null; msg('');
    var under = slots.map(function (s) { return s.prizeIdx; }), oi = LG.rigSwap(under, chosen.id, info.p);
    if (oi >= 0) { var o = slots[oi], t1 = chosen.sprite, t2 = o.sprite, tp = chosen.prizeIdx; chosen.g.remove(t1); o.g.remove(t2); chosen.g.add(t2); o.g.add(t1); chosen.sprite = t2; o.sprite = t1; chosen.prizeIdx = o.prizeIdx; o.prizeIdx = tp; }
    slots.forEach(function (s) { if (s !== chosen) s.dim = .55; });
    setTiger({ wave: 0, cheer: 1 }); hop = true; chosen.lt = 1; tone(392, .12, 'square', .05); await sleep(450); chime();
    var wp = new TH.Vector3(); chosen.g.getWorldPosition(wp); wp.y += 1.2; burst(wp); await sleep(900); burst(wp.clone().add(new TH.Vector3(0, .6, 0)));
    await sleep(500); liftAll(1, function (s) { return s !== chosen; }); await sleep(1500); window.HTFlow.snap(); await sleep(200);
    msg(''); window.HTFlow.show(info, cfg);
  }
  function pointer(e, click) {
    if (phase !== 'pick') return; var v = new TH.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), rc = new TH.Raycaster(); rc.setFromCamera(v, cam);
    var h = rc.intersectObjects(pickables, false)[0], s = h ? h.object.userData.slot : null;
    if (click) { if (s && pickRes) { chosenSlot = s; var r = pickRes; pickRes = null; r(s); } } else hoverSlot = s;
  }
  cv.addEventListener('pointerdown', function (e) { pointer(e, true); }); cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') pointer(e, false); });

  /* ---------- giao diện ---------- */
  function snow() { for (var i = 0; i < 22; i++) { var s = document.createElement('i'); s.className = 'sn'; s.textContent = '❄'; s.style.cssText = 'left:' + Math.random() * 100 + 'vw;animation-duration:' + (7 + Math.random() * 9) + 's;animation-delay:-' + Math.random() * 12 + 's;font-size:' + (10 + Math.random() * 16) + 'px'; document.body.appendChild(s); } }
  var go = $('go'), er = $('er');
  function enter() {
    var g = $('gate'); if (g.classList.contains('out')) return; g.classList.add('out'); setTimeout(function () { g.remove(); }, 400); play(bgm); try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.resume) AC.resume(); } catch (e) {}
    $('panel').hidden = false; msg('Bấm BẮT ĐẦU – cọp mở nắp cho bạn xem quà!');
  }
  $('gate').addEventListener('click', enter); $('gate').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') enter(); });
  $('mute').addEventListener('click', function () { muted = !muted; bgm.muted = race.muted = muted; $('mute').textContent = muted ? '🔇' : '🔊'; });
  go.disabled = true; go.textContent = 'Đang tải cọp…';
  Promise.all([tigerP, loadCfg()]).then(function (r) {
    window.HTFlow.ready(function () { return cfg; });
    if (r[0]) { try { tg = window.TR.make(TH); tg.g.rotation.y = -Math.PI / 2; tg.g.position.set(0, -1.4, TZ); S.add(tg.g); } catch (e) { console.warn(e); tg = null; fallbackTiger(); } } else fallbackTiger();
    go.disabled = false; go.textContent = '🐯 BẮT ĐẦU CHƠI'; setPrizes(cfg.prizes); applyLayout();
  });
  go.addEventListener('click', async function () {
    if (busy) return; er.textContent = ''; busy = true; go.disabled = true;
    try { if (!cfgOk) await loadCfg(); var info = await API.call('play', {}); } catch (e) { er.textContent = e.message; busy = false; go.disabled = false; return; }
    $('panel').hidden = true; msg(''); window.HTFlow.begin(info); run(info);
  });
  snow(); requestAnimationFrame(frame);
})();
