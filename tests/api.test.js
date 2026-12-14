/* Chạy chế độ thử (localStorage giả) kiểm tra luồng play → bill → claim → give */
var assert = require('assert'), store = {};
global.window = global; global.localStorage = { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); } };
global.HTL = { API: '' }; global.HTLogic = require('../logic.js'); require('../api.js');
var A = window.HTAPI;
(async function () {
  assert(A.demo);
  var c = await A.call('cfg'); assert.strictEqual(c.prizes.length, 5); assert(!('w' in c.prizes[0]), 'không lộ tỷ lệ cho khách');
  var r = await A.call('play'); assert(r.p >= 0 && r.p < 5 && r.tok);
  assert.strictEqual((await A.call('adm')).plays[0].st, 'Chờ hóa đơn');
  await assert.rejects(A.call('bill', { tok: r.tok, inv: '' }), /số hóa đơn/);
  await A.call('bill', { tok: r.tok, inv: 'HD1' }); assert.strictEqual((await A.call('adm')).plays[0].st, 'Chờ trao');
  var r2 = await A.call('play'); await assert.rejects(A.call('bill', { tok: r2.tok, inv: 'hd1' }), /đã tham gia/);
  await A.call('claim', { tok: r.tok, name: 'An', phone: '0901234567', share: 'fb' }); assert.strictEqual((await A.call('adm')).plays[1].name, 'An');
  await assert.rejects(A.call('give', { id: r2.id }), /chưa nhập/);
  var d = await A.call('adm'); d.prizes.forEach(function (p, i) { p.w = i === 3 ? 1 : 0; p.s = i === 3 ? 3 : -1; }); await A.call('save', { prizes: d.prizes, imgs: ['', '', '', 'data:image/png;base64,AAA', ''] });
  assert.strictEqual((await A.call('cfg')).prizes[3].i, 'data:image/png;base64,AAA');
  store.htl_plays = '[]';
  var ids = []; for (var i = 0; i < 3; i++) { var x = await A.call('play'); assert.strictEqual(x.p, 3); await A.call('bill', { tok: x.tok, inv: 'X' + i }); ids.push(x.id); }
  await assert.rejects(A.call('play'), /hết quà/i, 'lượt chờ trao giữ kho');
  await A.call('give', { id: ids[0] }); await A.call('give', { id: ids[0] });
  d = await A.call('adm'); assert.strictEqual(d.prizes[3].s, 2, 'trừ kho khi trao, mỗi lượt 1 lần');
  console.log('api OK');
})().catch(function (e) { console.error(e); process.exit(1); });
