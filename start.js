/* Vào trang thấy ngay nút BẮT ĐẦU. Nạp TRƯỚC game.js.
   Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên, nên ghi lại nhạc + AudioContext của game rồi bật khi khách chạm. */
(function () {
  var auds = [], ctxs = [], EV = ['pointerup', 'touchend', 'click', 'keydown'];
  var A = window.Audio;
  window.Audio = function () { var a = new A(); auds.push(a); return a; };
  ['AudioContext', 'webkitAudioContext'].forEach(function (k) {
    var C = window[k]; if (!C) return;
    window[k] = function () { var c = new C(); ctxs.push(c); return c; };
  });
  function off() { EV.forEach(function (e) { document.removeEventListener(e, unlock, true); }); }
  function unlock() {
    ctxs.forEach(function (c) { if (c.state === 'suspended' && c.resume) c.resume(); });
    var bgm = auds[0]; if (!bgm) return;
    if (!bgm.paused) { off(); return; }
    var p = bgm.play(); if (p && p.then) p.then(off, function () {});
  }
  EV.forEach(function (e) { document.addEventListener(e, unlock, true); });
  document.addEventListener('DOMContentLoaded', function () { var g = document.getElementById('gate'); if (g) g.click(); });
})();
