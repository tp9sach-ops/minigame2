/* HỔ TRÁO LY – backend Google Apps Script (dán vào Google Sheet: Tiện ích mở rộng → Apps Script).
   Triển khai: Triển khai → Ứng dụng web → Thực thi: Tôi · Người có quyền truy cập: Bất kỳ ai → copy link /exec dán vào config.js (HTL.API).
   (Tùy chọn) Mã quản trị: Cài đặt dự án → Thuộc tính tập lệnh → ADMIN_PIN. Không đặt = trang admin mở tự do.
   3 sheet tự tạo, xem/sửa trực tiếp được như trang admin vòng quay của Đua Cọp:
   · Cau_Hinh – tên game, số lần tráo, có bắt buộc hóa đơn   · Qua – 5 món quà: tên, biểu tượng, tỷ lệ, tồn kho, ẢNH quà   · Luot_Choi – mỗi lượt chơi.
   Luồng: play (bốc quà, "Chờ hóa đơn") → bill (nhập số hóa đơn, "Chờ trao") → claim (chia sẻ / tên + SĐT) → admin bấm give ("Đã trao"). */
var S_CFG = 'Cau_Hinh', S_QUA = 'Qua', S_LUOT = 'Luot_Choi', TTL = 30 * 60000;
var DEFP = [{ n: 'Ly nhựa', e: '🥤', w: 20, s: -1 }, { n: 'Gấu bông', e: '🧸', w: 10, s: -1 }, { n: 'Móc khóa', e: '🔑', w: 30, s: -1 }, { n: 'Sữa chua', e: '🥛', w: 30, s: -1 }, { n: 'Bánh ổ size 12', e: '🎂', w: 10, s: -1 }];
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function fail_(m, c) { return out_({ ok: false, m: m, c: c || '' }); }
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sh_(name, head) { var s = ss_().getSheetByName(name); if (!s) { s = ss_().insertSheet(name); s.appendRow(head); s.setFrozenRows(1); } return s; }
function cleanC_(c) { c = c || {}; return { title: String(c.title || 'HỔ TRÁO LY').slice(0, 60), swaps: Math.max(6, Math.min(40, +c.swaps || 18)), inv: c.inv === undefined ? true : !!c.inv, min: Math.max(0, +c.min || 0) }; }
function getCfg_() {
  var s = sh_(S_CFG, ['Khóa', 'Giá trị']), v = s.getDataRange().getValues(), o = {};
  if (v.length < 2) { s.getRange(2, 1, 4, 2).setValues([['title', 'HỔ TRÁO LY'], ['swaps', 18], ['inv', 'TRUE'], ['min', 0]]); v = s.getDataRange().getValues(); }
  for (var i = 1; i < v.length; i++) o[v[i][0]] = v[i][1];
  o.inv = String(o.inv).toUpperCase() !== 'FALSE'; return cleanC_(o);
}
function setCfg_(c) { c = cleanC_(c); sh_(S_CFG, ['Khóa', 'Giá trị']).getRange(2, 1, 4, 2).setValues([['title', c.title], ['swaps', c.swaps], ['inv', c.inv ? 'TRUE' : 'FALSE'], ['min', c.min]]); }
function getQua_() {
  var s = sh_(S_QUA, ['STT', 'Tên quà', 'Biểu tượng', 'Tỷ lệ (trọng số)', 'Tồn kho (trống = không giới hạn)', 'Ảnh quà (link hoặc dữ liệu ảnh)']), v = s.getDataRange().getValues(), o = [], i;
  if (v.length < 6) { for (i = 0; i < 5; i++) s.getRange(i + 2, 1, 1, 6).setValues([[i + 1, DEFP[i].n, DEFP[i].e, DEFP[i].w, '', '']]); v = s.getDataRange().getValues(); }
  for (i = 1; i <= 5; i++) { var r = v[i], d = DEFP[i - 1]; o.push({ n: String(r[1] || d.n).slice(0, 40), e: String(r[2] || '🎁').slice(0, 8), w: Math.max(0, +r[3] || 0), s: (r[4] === '' || r[4] == null || +r[4] < 0) ? -1 : Math.floor(+r[4]), i: String(r[5] || '') }); }
  return o;
}
function setQua_(arr, imgs) {
  var s = sh_(S_QUA, ['STT', 'Tên quà', 'Biểu tượng', 'Tỷ lệ (trọng số)', 'Tồn kho (trống = không giới hạn)', 'Ảnh quà (link hoặc dữ liệu ảnh)']), cur = getQua_();
  for (var i = 0; i < 5; i++) { var p = (arr || cur)[i] || cur[i], im = imgs && imgs[i] != null ? String(imgs[i]).slice(0, 45000) : cur[i].i;
    s.getRange(i + 2, 1, 1, 6).setValues([[i + 1, String(p.n || cur[i].n).slice(0, 40), String(p.e || '🎁').slice(0, 8), Math.max(0, +p.w || 0), (p.s === '' || p.s == null || +p.s < 0) ? '' : Math.floor(+p.s), im]]); }
}
function luot_() { return sh_(S_LUOT, ['ID', 'Thời gian', 'Mã lượt', 'Họ tên', 'SĐT', 'Số hóa đơn', 'Quà (STT)', 'Quà', 'Chia sẻ', 'Trạng thái']); }
function rowsOf_(sh) { var n = sh.getLastRow(); return n > 1 ? sh.getRange(2, 1, n - 1, 10).getValues() : []; }
function holds_(st, t, now) { return st === 'Chờ trao' || st === 'Đã trao' || (st === 'Chờ hóa đơn' && now - t < TTL); }
function left_(qua, rows, now) { return qua.map(function (q, i) { if (q.s < 0) return -1; var u = rows.filter(function (r) { return (+r[6]) - 1 === i && holds_(r[9], new Date(r[1]).getTime(), now); }).length; return Math.max(0, q.s - u); }); }
function draw_(ws) {
  ws = ws.map(function (w) { return Math.max(0, +w || 0); }); var sum = ws.reduce(function (a, b) { return a + b; }, 0), i;
  if (sum <= 0) return -1; var x = Math.random() * sum;
  for (i = 0; i < ws.length; i++) { x -= ws[i]; if (x < 0 && ws[i] > 0) return i; }
  for (i = ws.length - 1; i >= 0; i--) if (ws[i] > 0) return i; return -1;
}
function pub_() { var c = getCfg_(); return { title: c.title, swaps: c.swaps, inv: c.inv, min: c.min, prizes: getQua_().map(function (q) { return { n: q.n, e: q.e, i: q.i }; }) }; }
function findRow_(sh, tok) { var n = sh.getLastRow(); if (n < 2) return 0; var col = sh.getRange(2, 3, n - 1, 1).getValues(); for (var i = 0; i < col.length; i++) if (String(col[i][0]) === tok) return i + 2; return 0; }
function doGet() { return out_({ ok: true, d: pub_() }); }
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var b = JSON.parse((e && e.postData && e.postData.contents) || '{}'), a = b.a, sh, rows, i, now = Date.now();
    if (a === 'cfg') return out_({ ok: true, d: pub_() });
    if (a === 'play') {
      sh = luot_(); rows = rowsOf_(sh); var qua = getQua_(), lf = left_(qua, rows, now);
      var p = draw_(qua.map(function (q, k) { return lf[k] === 0 ? 0 : q.w; })); if (p < 0) return fail_('Tạm hết quà, vui lòng báo nhân viên');
      var id = rows.length + 1, tok = Utilities.getUuid().replace(/-/g, '');
      sh.appendRow([id, new Date(), tok, '', '', '', p + 1, qua[p].n, '', 'Chờ hóa đơn']); sh.getRange(sh.getLastRow(), 4, 1, 3).setNumberFormat('@');
      return out_({ ok: true, d: { id: id, p: p, tok: tok } });
    }
    if (a === 'bill' || a === 'claim') {
      sh = luot_(); var rw = findRow_(sh, String(b.tok || '')); if (!rw) return fail_('Không thấy lượt chơi, vui lòng báo nhân viên');
      if (a === 'bill') {
        var inv = String(b.inv || '').trim().slice(0, 40); if (!inv) return fail_('Vui lòng nhập số hóa đơn');
        rows = rowsOf_(sh); for (i = 0; i < rows.length; i++) if (i + 2 !== rw && String(rows[i][5]).toLowerCase() === inv.toLowerCase()) return fail_('Số hóa đơn này đã tham gia rồi', 'DUP');
        sh.getRange(rw, 6).setNumberFormat('@').setValue(inv); if (sh.getRange(rw, 10).getValue() === 'Chờ hóa đơn') sh.getRange(rw, 10).setValue('Chờ trao');
        return out_({ ok: true, d: { id: sh.getRange(rw, 1).getValue() } });
      }
      if (b.name) sh.getRange(rw, 4).setValue(String(b.name).slice(0, 60)); if (b.phone) sh.getRange(rw, 5).setNumberFormat('@').setValue(String(b.phone).slice(0, 15)); if (b.share) sh.getRange(rw, 9).setValue(String(b.share).slice(0, 200));
      return out_({ ok: true, d: { ok: 1 } });
    }
    var pin = PropertiesService.getScriptProperties().getProperty('ADMIN_PIN');
    if (pin && String(b.pin || '') !== pin) return fail_('Sai mã quản trị', 'PIN');
    if (a === 'adm') {
      sh = luot_(); rows = rowsOf_(sh); var q2 = getQua_(), l2 = left_(q2, rows, now), plays = [];
      for (i = rows.length - 1; i >= Math.max(0, rows.length - 300); i--) { var r = rows[i]; plays.push({ id: r[0], t: new Date(r[1]).getTime(), name: r[3], phone: r[4], inv: r[5], p: (+r[6]) - 1, pn: r[7], share: r[8], st: r[9] }); }
      return out_({ ok: true, d: { cfg: getCfg_(), prizes: q2.map(function (q, k) { q.left = l2[k]; return q; }), plays: plays } });
    }
    if (a === 'save') { if (b.cfg) setCfg_(b.cfg); if (b.prizes || b.imgs) setQua_(b.prizes, b.imgs); return out_({ ok: true, d: { ok: 1 } }); }
    if (a === 'give') {
      sh = luot_(); rows = rowsOf_(sh);
      for (i = 0; i < rows.length; i++) if (String(rows[i][0]) === String(b.id)) {
        if (rows[i][9] === 'Đã trao') return out_({ ok: true, d: { ok: 1 } });
        if (rows[i][9] === 'Chờ hóa đơn') return fail_('Khách chưa nhập số hóa đơn');
        sh.getRange(i + 2, 10).setValue('Đã trao'); var pi = (+rows[i][6]) - 1, qq = getQua_();
        if (qq[pi] && qq[pi].s > 0) { qq[pi].s--; setQua_(qq); }
        return out_({ ok: true, d: { ok: 1 } });
      }
      return fail_('Không thấy lượt chơi');
    }
    return fail_('Lệnh không hợp lệ');
  } catch (err) { return fail_(String(err && err.message || err)); }
  finally { try { lock.releaseLock(); } catch (x) {} }
}
