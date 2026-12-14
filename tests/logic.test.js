var L = require('../logic.js'), assert = require('assert');
var P = [{ w: 20, s: -1 }, { w: 10, s: -1 }, { w: 30, s: 0 }, { w: 0, s: -1 }, { w: 40, s: 5 }];
var cnt = [0, 0, 0, 0, 0], i, N = 60000;
for (i = 0; i < N; i++) cnt[L.draw(P)]++;
assert.strictEqual(cnt[2], 0, 'hết kho không được trúng'); assert.strictEqual(cnt[3], 0, 'tỷ lệ 0 không được trúng');
['0:20', '1:10', '4:40'].forEach(function (s) { var a = s.split(':'), exp = +a[1] / 70; assert(Math.abs(cnt[+a[0]] / N - exp) < 0.01, 'lệch tỷ lệ quà ' + a[0] + ' ' + cnt[+a[0]] / N + ' vs ' + exp); });
assert.strictEqual(L.draw([{ w: 0 }, { w: 5, s: 0 }]), -1);
assert.strictEqual(L.draw([{ w: 1 }, { w: 1 }], 0.999999), 1); assert.strictEqual(L.draw([{ w: 1 }, { w: 1 }], 0), 0);
for (var t = 0; t < 300; t++) {
  var pl = L.plan(5, 16), prev = 99;
  assert.strictEqual(pl.length, 16);
  pl.forEach(function (s) { assert(s.dur <= prev + 1e-9 && s.dur >= 0.2 && s.dur <= 1.0001, 'thời lượng phải giảm dần'); prev = s.dur;
    var used = {}; s.pairs.forEach(function (p) { assert(p[0] !== p[1]); assert(!used[p[0]] && !used[p[1]], 'cặp trùng nắp'); used[p[0]] = used[p[1]] = 1; assert(p[0] >= 0 && p[0] < 5 && p[1] >= 0 && p[1] < 5); }); });
  assert(pl[0].dur > pl[15].dur * 3, 'đầu chậm cuối nhanh'); assert(pl[15].pairs.length === 2, 'cuối tráo 2 cặp');
}
/* mô phỏng: sau khi tráo + đổi ngầm, nắp khách chọn luôn chứa đúng quà đã bốc */
for (t = 0; t < 2000; t++) {
  var under = [0, 1, 2, 3, 4]; L.plan(5, 16).forEach(function (s) { s.pairs.forEach(function (p) { var x = under[p[0]]; under[p[0]] = under[p[1]]; under[p[1]] = x; }); });
  var prize = Math.floor(Math.random() * 5), ch = Math.floor(Math.random() * 5), o = L.rigSwap(under, ch, prize);
  if (o >= 0) { var y = under[ch]; under[ch] = under[o]; under[o] = y; }
  assert.strictEqual(under[ch], prize); assert.strictEqual(under.slice().sort().join(), '0,1,2,3,4');
}
console.log('logic OK');
