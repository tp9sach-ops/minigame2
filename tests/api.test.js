/* Chạy chế độ thử (localStorage giả) để kiểm tra luồng play/adm/save/give */
var assert = require('assert'), store = {};
global.window = global; global.localStorage = { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); } };
global.HTL = { API: '' }; global.HTLogic = require('../logic.js'); require('../api.js');
var A = window.HTAPI;
(async function () {
  assert(A.demo);
  var c = await A.call('cfg'); assert.strictEqual(c.prizes.length, 5); assert(!('w' in c.prizes[0]), 'không lộ tỷ lệ cho khách');
  var r = await A.call('play', { name: 'An', phone: '0901234567', inv: 'HD1' }); assert(r.p >= 0 && r.p < 5);
  await assert.rejects(A.call('play', { name: 'An', phone: '999', inv: 'HD1' }), /đã tham gia/);
  await assert.rejects(A.call('play', { name: 'An', phone: '999', inv: '' }), /số hóa đơn/);
  var d = await A.call('adm'); d.cfg.prizes.forEach(function (p, i) { p.w = i === 3 ? 1 : 0; p.s = i === 3 ? 2 : -1; }); await A.call('save', { cfg: d.cfg });
  for (var i = 0; i < 20; i++) { var x = await A.call('play', { name: 'B', phone: '999', inv: 'X' + i }); assert.strictEqual(x.p, 3, 'chỉ quà 3 có tỷ lệ'); }
  d = await A.call('adm'); assert.strictEqual(d.plays.length, 21); assert.strictEqual(d.plays[0].st, 'Chưa trao');
  await A.call('give', { id: d.plays[0].id }); await A.call('give', { id: d.plays[0].id }); await A.call('give', { id: d.plays[1].id });
  d = await A.call('adm'); assert.strictEqual(d.cfg.prizes[3].s, 0, 'trừ kho khi trao, mỗi lượt 1 lần'); 
  await assert.rejects(A.call('play', { name: 'C', phone: '999', inv: 'ZZ' }), /hết quà/i);
  console.log('api OK');
})().catch(function (e) { console.error(e); process.exit(1); });
