/* Kết nối: có HTL.API → gọi Apps Script (Code.gs); không có → chế độ thử lưu localStorage (chỉ trên máy này). */
(function () {
  var C = window.HTL || {}, L = window.HTLogic;
  var DEF = { title: 'HỔ TRÁO LY', inv: true, swaps: 16, prizes: [
    { n: 'Ly nhựa', e: '🥤', i: '', w: 20, s: -1 }, { n: 'Gấu bông', e: '🧸', i: '', w: 10, s: -1 }, { n: 'Móc khóa', e: '🔑', i: '', w: 30, s: -1 },
    { n: 'Sữa chua', e: '🥛', i: '', w: 30, s: -1 }, { n: 'Bánh ổ size 12', e: '🎂', i: '', w: 10, s: -1 }] };
  function ls(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lw(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function err(m, c) { var e = new Error(m); e.code = c; return e; }
  function clean(c) {
    var o = { title: String(c.title || DEF.title).slice(0, 60), inv: !!c.inv, swaps: Math.max(6, Math.min(40, +c.swaps || 16)), prizes: [] };
    for (var i = 0; i < 5; i++) { var p = (c.prizes || [])[i] || DEF.prizes[i]; o.prizes.push({ n: String(p.n || 'Quà ' + (i + 1)).slice(0, 40), e: String(p.e || '🎁').slice(0, 8), i: String(p.i || '').slice(0, 400), w: Math.max(0, +p.w || 0), s: (p.s === '' || p.s == null || +p.s < 0) ? -1 : Math.floor(+p.s) }); }
    return o;
  }
  function pub(c) { return { title: c.title, inv: c.inv, swaps: c.swaps, prizes: c.prizes.map(function (p) { return { n: p.n, e: p.e, i: p.i }; }) }; }
  var local = {
    cfg: function () { return pub(clean(ls('htl_cfg', DEF))); },
    play: function (d) {
      var c = clean(ls('htl_cfg', DEF)), pl = ls('htl_plays', []), inv = String(d.inv || '').trim();
      if (c.inv && !inv) throw err('Vui lòng nhập số hóa đơn');
      if (inv && pl.some(function (x) { return x.inv === inv; })) throw err('Số hóa đơn này đã tham gia rồi', 'DUP');
      var p = L.draw(c.prizes); if (p < 0) throw err('Tạm hết quà, vui lòng báo nhân viên');
      var r = { id: pl.length + 1, t: Date.now(), name: String(d.name || '').slice(0, 60), phone: String(d.phone || '').slice(0, 15), inv: inv, p: p, pn: c.prizes[p].n, st: 'Chưa trao' };
      pl.push(r); lw('htl_plays', pl); return { id: r.id, p: p };
    },
    adm: function () { return { cfg: clean(ls('htl_cfg', DEF)), plays: ls('htl_plays', []).slice(-300).reverse() }; },
    save: function (d) { lw('htl_cfg', clean(d.cfg)); return { ok: 1 }; },
    give: function (d) {
      var pl = ls('htl_plays', []), c = clean(ls('htl_cfg', DEF)), r = pl.filter(function (x) { return x.id == d.id; })[0];
      if (!r) throw err('Không thấy lượt chơi'); if (r.st === 'Đã trao') return { ok: 1 };
      r.st = 'Đã trao'; var p = c.prizes[r.p]; if (p && p.s > 0) p.s--; lw('htl_plays', pl); lw('htl_cfg', c); return { ok: 1 };
    }
  };
  function remote(a, d) {
    return fetch(C.API, { method: 'POST', body: JSON.stringify(Object.assign({ a: a }, d || {})) })
      .then(function (r) { return r.json(); }, function () { throw err('Không kết nối được máy chủ, vui lòng thử lại'); })
      .then(function (j) { if (!j.ok) throw err(j.m || 'Lỗi', j.c); return j.d; });
  }
  window.HTAPI = {
    demo: !C.API, DEF: DEF, clean: clean,
    call: function (a, d) { if (C.API) return remote(a, d); try { return Promise.resolve(local[a](d || {})); } catch (e) { return Promise.reject(e); } }
  };
})();
