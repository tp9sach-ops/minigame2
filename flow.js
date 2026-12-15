/* Sau khi cọp mở nắp trúng quà: (1) nhập SỐ HÓA ĐƠN → (2) CHIA SẺ (hoặc nhập tên + SĐT) – giống các bước sau của Đua Cọp.
   Lượt đã ghi trên máy chủ từ lúc bấm BẮT ĐẦU ("Chờ hóa đơn"); nhập hóa đơn xong thành "Chờ trao" → nhân viên bấm TRAO QUÀ ở admin ngay.
   Nạp TRƯỚC game.js (game.js gọi HTFlow.ready / begin / snap / show). */
(function () {
  var API = window.HTAPI, WK = 'htl_wait', TTL = 30 * 60e3, HASH = '#9sach #banhsaurieng9sach #hotraoly #xuantet9sach #rinhlocdauxuan', FILE = 'ho-trao-ly-rinh-loc-dau-xuan.jpg';
  var getCfg = function () { return null; }, cur = null, want = false, snapC = null, collage = null;
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function box() { var rs = $('rs'); rs.hidden = false; document.body.classList.add('rsopen'); return rs.querySelector('.box'); }
  /* lượt chờ gắn với máy chủ đã tạo ra nó: đổi máy chủ (hoặc chế độ thử) thì lượt cũ bị bỏ, khỏi báo "Không thấy lượt chơi" */
  function apiKey() { return (window.HTL && window.HTL.API) || 'demo'; }
  function wGet() { try { var w = JSON.parse(localStorage.getItem(WK) || 'null'); if (w && w.tok && w.a === apiKey() && Date.now() - w.t < TTL) return w; } catch (e) {} return null; }
  function wSet(o) { o.a = apiKey(); try { localStorage.setItem(WK, JSON.stringify(o)); } catch (e) {} }
  function gone(e) { return !!(e && /Không thấy lượt chơi/.test(e.message || '')); }
  /* máy chủ không còn lượt này (quá hạn / đã xóa): bỏ lượt, cho chơi lại thay vì kẹt ở màn nhập hóa đơn */
  function expired() { wClear(); var b = box(); b.innerHTML = "<h2>Lượt chơi không còn</h2><p>Lượt chơi này đã hết hạn hoặc không còn trên hệ thống. Bạn bấm <b>CHƠI LƯỢT MỚI</b> để chơi lại nhé!</p><button class='btn' type='button' onclick='location.reload()'>CHƠI LƯỢT MỚI</button>"; }
  function wClear() { try { localStorage.removeItem(WK); } catch (e) {} }
  function prizeImg(p) { return p && p.i ? "<img class='gimg' src='" + esc(p.i) + "' alt=''>" : "<div class='big'>" + esc((p && p.e) || '🎁') + "</div>"; }
  function caption(pn) { return '🐯🎁 Mình vừa chơi Hổ Tráo Ly – Xuân Tết 9 Sạch và rinh được ' + pn + ' luôn nè! 🎉🌼\nCọp tráo nắp nhanh hoa cả mắt mà mình vẫn chọn trúng, may mắn đầu xuân quá đi! 🔥\n👉 Ai có hóa đơn mua sắm tại 9 Sạch là được chơi, mọi người thử vận may như mình nha! 😍\n' + HASH; }

  /* chụp cảnh 3D ngay sau khi vẽ xong khung hình (canvas WebGL không giữ buffer) */
  window.HTSnap = function () {
    if (!want) return; want = false;
    try { var cv = $('cv'), c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; var x = c.getContext('2d'); x.fillStyle = '#7a0f1c'; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, 0, 0); snapC = c; } catch (e) { snapC = null; }
  };
  function loadImg(src) { return new Promise(function (ok) { if (!src) return ok(null); var im = new Image(); if (!/^data:/.test(src)) im.crossOrigin = 'anonymous'; im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
  function rrect(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
  function fit(x, t, max, w, wt) { var s = max; do { x.font = wt + ' ' + s + 'px "Be Vietnam Pro",sans-serif'; s -= 2; } while (s > 24 && x.measureText(t).width > w); }
  /* ảnh chia sẻ 1080×1350: trên = khoảnh khắc cọp mở nắp, dưới = HÌNH QUÀ khách trúng, dải chữ + hashtag */
  function mkCollage(pz) {
    return loadImg(pz.i).then(function (gi) {
      var W = 1080, H = 1350, TOP = 700, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#c4161c'); g.addColorStop(1, '#5a0a12'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (snapC) { var k = Math.max(W / snapC.width, TOP / snapC.height), w = snapC.width * k, h = snapC.height * k; x.save(); x.beginPath(); x.rect(0, 0, W, TOP); x.clip(); x.drawImage(snapC, (W - w) / 2, -(h - TOP) * .3, w, h); x.restore(); }
      x.fillStyle = '#ffd54a'; x.fillRect(0, TOP, W, 10);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe9b8'; x.font = '800 40px "Be Vietnam Pro",sans-serif'; x.fillText('QUÀ MÌNH RINH ĐƯỢC', W / 2, TOP + 56);
      if (gi) { var s = Math.min(560 / gi.width, 330 / gi.height); x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 26; x.shadowOffsetY = 12; x.drawImage(gi, W / 2 - gi.width * s / 2, TOP + 100, gi.width * s, gi.height * s); x.restore(); }
      else { x.font = '230px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.fillStyle = '#fff'; x.fillText(pz.e || '🎁', W / 2, TOP + 250); }
      rrect(x, 90, TOP + 460, W - 180, 96, 48); x.fillStyle = '#ffd54a'; x.fill(); x.fillStyle = '#7a0a1c'; fit(x, pz.n, 54, W - 260, '900'); x.fillText(pz.n, W / 2, TOP + 510);
      x.fillStyle = '#fff1c2'; x.font = '700 34px "Be Vietnam Pro",sans-serif'; x.fillText('Hổ Tráo Ly · Xuân Tết 9 Sạch 🌼', W / 2, TOP + 596);
      x.fillStyle = '#ffd54a'; x.font = '600 28px "Be Vietnam Pro",sans-serif'; x.fillText('#9sach #banhsaurieng9sach #hotraoly #xuantet9sach', W / 2, H - 28);
      return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, 'image/jpeg', .9); });
    });
  }
  function step1(info, pz) {
    cur = { info: info, pz: pz }; var b = box();
    b.innerHTML = "<div class='big'>🎉</div><h2>Chúc mừng bạn trúng</h2>" + prizeImg(pz) + "<h1>" + esc(pz.n) + "</h1><p>Nhập <b>số hóa đơn</b> để xác nhận và nhận quà nhé!</p><input id='bh' placeholder='Số hóa đơn' autocomplete='off' aria-label='Số hóa đơn'><p id='be' class='err'></p><button id='bb' class='btn' type='button'>✅ XÁC NHẬN NHẬN QUÀ</button>";
    $('bb').onclick = function () {
      var v = $('bh').value.trim(); if (!v) { $('be').textContent = 'Vui lòng nhập số hóa đơn'; return; } $('bb').disabled = true; $('be').textContent = '';
      API.call('bill', { tok: info.tok, inv: v }).then(function () { wSet({ tok: info.tok, id: info.id, p: info.p, t: Date.now(), billed: 1 }); step2(); }, function (e) { if (gone(e)) return expired(); $('be').textContent = e.message; $('bb').disabled = false; });
    };
  }
  function step2() {
    var info = cur.info, pz = cur.pz, b = box(), url = null;
    b.innerHTML = "<div class='lx big'></div><h2>Đã ghi nhận hóa đơn!</h2><h1>" + esc(pz.n) + "</h1><img id='cim' class='cim' alt='' hidden><p id='cms'>Đang tạo ảnh chia sẻ…</p><div id='cac' hidden><button id='sh' class='btn' type='button'>📣 CHIA SẺ LÊN FACEBOOK</button><button id='dl' class='btn alt' type='button'>💾 Lưu ảnh về máy</button><textarea id='ct' rows='5' readonly></textarea><button id='cp' class='btn alt' type='button'>📋 Sao chép nội dung bài đăng</button></div><details><summary>Không dùng Facebook? Nhập tên + SĐT</summary><input id='cn' placeholder='Họ tên' autocomplete='name'><input id='cph' type='tel' inputmode='numeric' maxlength='11' placeholder='Số điện thoại' autocomplete='tel'><button id='cb' class='btn alt' type='button'>Gửi thông tin</button></details><p class='code'>Đưa màn hình này cho nhân viên để nhận quà · Mã lượt #" + esc(info.id) + "</p><button class='btn' onclick='location.reload()'>Đóng</button>";
    var cap = caption(pz.n); $('ct').value = cap;
    $('cp').onclick = function () { $('ct').select(); try { navigator.clipboard.writeText(cap); } catch (e) { document.execCommand('copy'); } $('cp').textContent = '✔ Đã sao chép'; };
    $('cb').onclick = function () { var n = $('cn').value.trim(), p = $('cph').value.replace(/\D/g, ''); if (n.length < 2 || !/^\d{9,11}$/.test(p)) { $('cb').textContent = 'Nhập họ tên + SĐT đúng nhé'; return; } API.call('claim', { tok: info.tok, name: n, phone: p }).then(function () { $('cb').textContent = '✔ Đã gửi'; $('cb').disabled = true; }, function (e) { if (gone(e)) return expired(); $('cb').textContent = e.message; }); };
    mkCollage(pz).then(function (blob) {
      collage = blob; if (!blob) { $('cms').textContent = 'Chúc mừng bạn! Hãy chụp màn hình này để khoe bạn bè nhé.'; return; }
      url = URL.createObjectURL(blob); $('cim').src = url; $('cim').hidden = false; $('cms').textContent = 'Ảnh khoe quà đã sẵn sàng!'; $('cac').hidden = false;
      $('dl').onclick = function () { var a = document.createElement('a'); a.href = url; a.download = FILE; document.body.appendChild(a); a.click(); a.remove(); };
      $('sh').onclick = function () {
        var f = null; try { f = new File([blob], FILE, { type: 'image/jpeg' }); } catch (e) {}
        try { navigator.clipboard.writeText(cap); } catch (e) {}
        API.call('claim', { tok: info.tok, share: 'facebook' }).catch(function () {});
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: cap }).catch(function () {});
        else { $('dl').click(); $('cms').textContent = 'Đã lưu ảnh + sao chép nội dung. Dán vào bài Facebook nhé!'; window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(location.href.split('#')[0]) + '&quote=' + encodeURIComponent(HASH), '_blank'); }
      };
    });
  }
  window.HTFlow = {
    ready: function (fn) {
      getCfg = fn; var w = wGet(); if (!w || w.billed) return;
      /* tải lại trang giữa chừng: cho nhập lại hóa đơn của lượt đang chờ */
      var go = $('go'); if (go) go.addEventListener('click', function () {}, { once: true });
      var cfg = fn(); if (cfg && cfg.prizes && cfg.prizes[w.p]) { $('panel').hidden = true; step1({ id: w.id, p: w.p, tok: w.tok }, cfg.prizes[w.p]); }
    },
    begin: function (info) { wSet({ tok: info.tok, id: info.id, p: info.p, t: Date.now() }); },
    snap: function () { want = true; },
    show: function (info, cfg) { step1(info, cfg.prizes[info.p]); }
  };
})();
