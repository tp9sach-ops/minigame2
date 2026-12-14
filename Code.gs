/* HỔ TRÁO LY – backend Google Apps Script (dán vào Google Sheet: Tiện ích mở rộng → Apps Script).
   Triển khai: Triển khai → Ứng dụng web → Thực thi: Tôi · Người có quyền truy cập: Bất kỳ ai → copy link /exec dán vào config.js (HTL.API).
   (Tùy chọn) Đặt mã quản trị: Cài đặt dự án → Thuộc tính tập lệnh → ADMIN_PIN. Không đặt = trang admin mở tự do. */
var SHEET = 'Luot_Choi';
var DEF = { title: 'HỔ TRÁO LY', inv: true, swaps: 16, prizes: [
  { n: 'Ly nhựa', e: '🥤', i: '', w: 20, s: -1 }, { n: 'Gấu bông', e: '🧸', i: '', w: 10, s: -1 }, { n: 'Móc khóa', e: '🔑', i: '', w: 30, s: -1 },
  { n: 'Sữa chua', e: '🥛', i: '', w: 30, s: -1 }, { n: 'Bánh ổ size 12', e: '🎂', i: '', w: 10, s: -1 }] };
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function fail_(m, c) { return out_({ ok: false, m: m, c: c || '' }); }
function clean_(c) {
  var o = { title: String(c.title || DEF.title).slice(0, 60), inv: !!c.inv, swaps: Math.max(6, Math.min(40, +c.swaps || 16)), prizes: [] };
  for (var i = 0; i < 5; i++) { var p = (c.prizes || [])[i] || DEF.prizes[i];
    o.prizes.push({ n: String(p.n || 'Quà ' + (i + 1)).slice(0, 40), e: String(p.e || '🎁').slice(0, 8), i: String(p.i || '').slice(0, 400), w: Math.max(0, +p.w || 0), s: (p.s === '' || p.s == null || +p.s < 0) ? -1 : Math.floor(+p.s) }); }
  return o;
}
function getCfg_() { var s = PropertiesService.getScriptProperties().getProperty('CFG'); if (s) { try { return clean_(JSON.parse(s)); } catch (e) {} } return clean_(DEF); }
function setCfg_(c) { PropertiesService.getScriptProperties().setProperty('CFG', JSON.stringify(clean_(c))); }
function pub_(c) { return { title: c.title, inv: c.inv, swaps: c.swaps, prizes: c.prizes.map(function (p) { return { n: p.n, e: p.e, i: p.i }; }) }; }
function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(['ID', 'Thời gian', 'Họ tên', 'SĐT', 'Số hóa đơn', 'Quà (STT)', 'Quà', 'Trạng thái']); sh.setFrozenRows(1); sh.getRange('C:E').setNumberFormat('@'); }
  return sh;
}
function draw_(prizes) {
  var ws = prizes.map(function (p) { return p.s === 0 ? 0 : Math.max(0, +p.w || 0); }), sum = 0, i;
  for (i = 0; i < ws.length; i++) sum += ws[i];
  if (sum <= 0) return -1;
  var x = Math.random() * sum;
  for (i = 0; i < ws.length; i++) { x -= ws[i]; if (x < 0 && ws[i] > 0) return i; }
  for (i = ws.length - 1; i >= 0; i--) if (ws[i] > 0) return i;
  return -1;
}
function doGet() { return out_({ ok: true, d: pub_(getCfg_()) }); }
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var b = JSON.parse((e && e.postData && e.postData.contents) || '{}'), a = b.a, cfg = getCfg_(), sh, rows, i;
    if (a === 'cfg') return out_({ ok: true, d: pub_(cfg) });
    if (a === 'play') {
      var inv = String(b.inv || '').trim();
      if (cfg.inv && !inv) return fail_('Vui lòng nhập số hóa đơn');
      sh = sheet_(); rows = sh.getLastRow();
      if (inv && rows > 1) { var col = sh.getRange(2, 5, rows - 1, 1).getValues(); for (i = 0; i < col.length; i++) if (String(col[i][0]) === inv) return fail_('Số hóa đơn này đã tham gia rồi', 'DUP'); }
      var p = draw_(cfg.prizes); if (p < 0) return fail_('Tạm hết quà, vui lòng báo nhân viên');
      var id = rows; /* hàng tiêu đề = 1 → ID = số lượt đã có + 1 */
      sh.appendRow([id, new Date(), String(b.name || '').slice(0, 60), String(b.phone || '').slice(0, 15), inv, p + 1, cfg.prizes[p].n, 'Chưa trao']);
      return out_({ ok: true, d: { id: id, p: p } });
    }
    var pin = PropertiesService.getScriptProperties().getProperty('ADMIN_PIN');
    if (pin && String(b.pin || '') !== pin) return fail_('Sai mã quản trị', 'PIN');
    if (a === 'adm') {
      sh = sheet_(); rows = sh.getLastRow(); var plays = [];
      if (rows > 1) { var from = Math.max(2, rows - 299), v = sh.getRange(from, 1, rows - from + 1, 8).getValues();
        for (i = v.length - 1; i >= 0; i--) plays.push({ id: v[i][0], t: new Date(v[i][1]).getTime(), name: v[i][2], phone: v[i][3], inv: v[i][4], p: (+v[i][5]) - 1, pn: v[i][6], st: v[i][7] }); }
      return out_({ ok: true, d: { cfg: cfg, plays: plays } });
    }
    if (a === 'save') { setCfg_(b.cfg || {}); return out_({ ok: true, d: { ok: 1 } }); }
    if (a === 'give') {
      sh = sheet_(); rows = sh.getLastRow();
      for (i = 2; i <= rows; i++) if (String(sh.getRange(i, 1).getValue()) === String(b.id)) {
        if (sh.getRange(i, 8).getValue() === 'Đã trao') return out_({ ok: true, d: { ok: 1 } });
        sh.getRange(i, 8).setValue('Đã trao'); var pi = (+sh.getRange(i, 6).getValue()) - 1;
        if (cfg.prizes[pi] && cfg.prizes[pi].s > 0) { cfg.prizes[pi].s--; setCfg_(cfg); }
        return out_({ ok: true, d: { ok: 1 } });
      }
      return fail_('Không thấy lượt chơi');
    }
    return fail_('Lệnh không hợp lệ');
  } catch (err) { return fail_(String(err && err.message || err)); }
  finally { try { lock.releaseLock(); } catch (x) {} }
}
