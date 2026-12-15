/* ĐẾM NGƯỢC CHỌN NẮP: 5 giây, có tiếng tích tắc (nhạc nền vẫn chạy). Hết giờ thì tự mở một nắp ngẫu nhiên.
   HTCount(chonCuaKhach, chonNgauNhien, tone) -> Promise nắp được mở. */
window.HTCount = function (picked, auto, tone) {
  var SEC = 5, d = document.createElement('div'), t0 = Date.now(), last = -1;
  d.className = 'dem'; d.setAttribute('role', 'timer'); document.body.appendChild(d);
  return new Promise(function (ok) {
    var done = false, iv;
    function end(s) { if (done) return; done = true; clearInterval(iv); d.remove(); ok(s); }
    function step() {
      var el = (Date.now() - t0) / 1000, half = Math.floor(el * 2), left = Math.max(0, Math.ceil(SEC - el));
      d.style.setProperty('--p', Math.max(0, 1 - el / SEC)); d.textContent = left;
      if (el >= SEC) { tone(196, .45, 'square', .12); return end(auto()); }
      if (half !== last) { last = half; tone(half % 2 ? 900 : 1300, .05, 'square', half % 2 ? .07 : .13); d.classList.toggle('gap', left <= 2); }
    }
    iv = setInterval(step, 50); step();
    picked.then(end);
  });
};
