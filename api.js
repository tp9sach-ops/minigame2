/* Kết nối: có HTL.API → gọi Apps Script (Code.gs); không có → CHẾ ĐỘ THỬ lưu localStorage (chỉ trên máy này). Hai chế độ trả về cùng dạng dữ liệu.
   Khách: cfg, play, bill, claim · Admin: adm, save, give.
   Luồng: play (máy chủ bốc quà, ghi lượt "Chờ hóa đơn") → khách chơi → bill (nhập số hóa đơn → "Chờ trao") → claim (chia sẻ, hoặc tên + SĐT bổ sung). */
(function () {
  var C = window.HTL || {}, L = window.HTLogic, TTL = 30 * 60000;
  var DEFP = [{ n: 'Ly nhựa', e: '🥤', w: 20, s: -1 }, { n: 'Gấu bông', e: '🧸', w: 10, s: -1 }, { n: 'Móc khóa', e: '🔑', w: 30, s: -1 },
    { n: 'Sữa chua', e: '🥛', w: 30, s: -1 }, { n: 'Bánh ổ size 12', e: '🎂', w: 10, s: -1 }];
  var DEFC = { title: 'HỔ TRÁO LY', swaps: 18, inv: true, min: 0 };
  function ls(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lw(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function err(m, c) { var e = new Error(m); e.code = c; return e; }
  function cleanP(arr) { var o = []; for (var i = 0; i < 5; i++) { var p = (arr || [])[i] || DEFP[i]; o.push({ n: String(p.n || 'Quà ' + (i + 1)).slice(0, 40), e: String(p.e || '🎁').slice(0, 8), w: Math.max(0, +p.w || 0), s: (p.s === '' || p.s == null || +p.s < 0) ? -1 : Math.floor(+p.s) }); } return o; }
  function cleanC(c) { c = c || {}; return { title: String(c.title || DEFC.title).slice(0, 60), swaps: Math.max(6, Math.min(40, +c.swaps || DEFC.swaps)), inv: c.inv === undefined ? true : !!c.inv, min: Math.max(0, +c.min || 0) }; }
  function imgs() { var a = ls('htl_img', []), o = []; for (var i = 0; i < 5; i++) o.push(String(a[i] || '')); return o; }
  /* tồn kho còn lại = tồn − (lượt chờ trao + đã trao + lượt đang chờ hóa đơn chưa quá hạn); -1 = không giới hạn */
  function holds(r, now) { return r.st === 'Chờ trao' || r.st === 'Đã trao' || (r.st === 'Chờ hóa đơn' && now - r.t < TTL); }
  function left(p, pl, i, now) { return p.s < 0 ? -1 : Math.max(0, p.s - pl.filter(function (x) { return x.p === i && holds(x, now); }).length); }
  function pub() { var c = cleanC(ls('htl_cfg', DEFC)), p = cleanP(ls('htl_prizes', DEFP)), im = imgs(); return { title: c.title, swaps: c.swaps, inv: c.inv, min: c.min, prizes: p.map(function (x, i) { return { n: x.n, e: x.e, i: im[i] }; }) }; }
  function find(pl, tok) { return pl.filter(function (x) { return x.tok === tok; })[0]; }
  var local = {
    cfg: function () { return pub(); },
    play: function () {
      var pr = cleanP(ls('htl_prizes', DEFP)), pl = ls('htl_plays', []), now = Date.now();
      var p = L.draw(pr.map(function (x, i) { return { w: x.w, s: left(x, pl, i, now) }; })); if (p < 0) throw err('Tạm hết quà, vui lòng báo nhân viên');
      var r = { id: pl.length + 1, t: now, tok: Math.random().toString(36).slice(2) + now.toString(36), name: '', phone: '', inv: '', share: '', p: p, pn: pr[p].n, st: 'Chờ hóa đơn' };
      pl.push(r); lw('htl_plays', pl); return { id: r.id, p: p, tok: r.tok };
    },
    bill: function (d) {
      var pl = ls('htl_plays', []), r = find(pl, d.tok), inv = String(d.inv || '').trim().slice(0, 40);
      if (!r) throw err('Không thấy lượt chơi, vui lòng báo nhân viên');
      if (!inv) throw err('Vui lòng nhập số hóa đơn');
      if (r.inv === inv) return { id: r.id };
      if (pl.some(function (x) { return x.inv && x.inv.toLowerCase() === inv.toLowerCase() && x !== r; })) throw err('Số hóa đơn này đã tham gia rồi', 'DUP');
      r.inv = inv; if (r.st === 'Chờ hóa đơn') r.st = 'Chờ trao'; lw('htl_plays', pl); return { id: r.id };
    },
    claim: function (d) {
      var pl = ls('htl_plays', []), r = find(pl, d.tok); if (!r) throw err('Không thấy lượt chơi');
      if (d.name) r.name = String(d.name).slice(0, 60); if (d.phone) r.phone = String(d.phone).slice(0, 15); if (d.share) r.share = String(d.share).slice(0, 200);
      lw('htl_plays', pl); return { ok: 1 };
    },
    adm: function () {
      var pr = cleanP(ls('htl_prizes', DEFP)), pl = ls('htl_plays', []), im = imgs(), now = Date.now();
      return { cfg: cleanC(ls('htl_cfg', DEFC)), prizes: pr.map(function (x, i) { return Object.assign({ i: im[i], left: left(x, pl, i, now) }, x); }), plays: pl.slice(-300).reverse().map(function (x) { var y = Object.assign({}, x); delete y.tok; return y; }) };
    },
    save: function (d) {
      if (d.cfg) lw('htl_cfg', cleanC(d.cfg)); if (d.prizes) lw('htl_prizes', cleanP(d.prizes));
      if (d.imgs) { var a = imgs(); d.imgs.forEach(function (v, i) { if (v != null && i < 5) a[i] = String(v).slice(0, 45000); }); lw('htl_img', a); }
      return { ok: 1 };
    },
    give: function (d) {
      var pl = ls('htl_plays', []), r = pl.filter(function (x) { return x.id == d.id; })[0];
      if (!r) throw err('Không thấy lượt chơi'); if (r.st === 'Đã trao') return { ok: 1 };
      if (r.st === 'Chờ hóa đơn') throw err('Khách chưa nhập số hóa đơn');
      var pr = cleanP(ls('htl_prizes', DEFP)); r.st = 'Đã trao'; if (pr[r.p] && pr[r.p].s > 0) pr[r.p].s--;
      lw('htl_plays', pl); lw('htl_prizes', pr); return { ok: 1 };
    }
  };
  function remote(a, d) {
    return fetch(C.API, { method: 'POST', body: JSON.stringify(Object.assign({ a: a }, d || {})) })
      .then(function (r) { return r.json(); }, function () { throw err('Không kết nối được máy chủ, vui lòng thử lại'); })
      .then(function (j) { if (!j.ok) throw err(j.m || 'Lỗi', j.c); return j.d; });
  }
  window.HTAPI = {
    demo: !C.API, DEFP: DEFP, DEFC: DEFC,
    call: function (a, d) { if (C.API) return remote(a, d); try { return Promise.resolve(local[a](d || {})); } catch (e) { return Promise.reject(e); } }
  };
})();
