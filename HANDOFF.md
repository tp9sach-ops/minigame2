# HANDOFF – Hổ Tráo Ly (minigame2) – chương trình TẾT · cập nhật 14/12/2026

## Bối cảnh
Mini game thứ 2 của 9 Sạch, làm theo game Đua Cọp (repo `tp9sach-ops/luutru`). **TUYỆT ĐỐI không sửa luutru**, chỉ đọc. Mọi cập nhật nằm ở `tp9sach-ops/minigame2`, nhánh main. Đây là chương trình TẾT.

## Yêu cầu cố định của Gp
- Giữ đúng tỷ lệ cơ thể cọp: KHÔNG kéo dài/co giãn tay hay bất kỳ bộ phận nào. Chỉ xoay xương và dịch cả thân.
- Vào trang thấy ngay nút BẮT ĐẦU. Cọp đội mũ thần tài (không băng đỏ), nền mai đào Tết.
- Cọp đậy nắp và tráo như thật, cuối tráo cực nhanh. Trúng quà mới nhập số hóa đơn và chia sẻ (giống Đua Cọp).
- Ảnh quà thật hiện trên dĩa. Trang quản trị có các sheet giống admin vòng quay.
- Sau mỗi phiên gửi prompt bàn giao chi tiết.

## File
- `game.js` cảnh 3D + luồng chơi. `shuffle.js` nạp game.js rồi vá bằng tìm-và-thay lúc chạy (bố cục nắp, camera, tráo); hụt 1 chỗ vá thì chạy game gốc.
- `paws.js` IK trên xương tay thật (upperarm/forearm), thân cọp chỉ tịnh tiến. `tet3d.js` mũ, cây, đèn lồng, sàn, phông. `tet.js`, `tet.css`, `start.js`.
- `flow.js` hóa đơn → ảnh khoe quà → chia sẻ. `api.js` (chế độ thử localStorage), `Code.gs` (sheet Cau_Hinh · Qua · Luot_Choi), `admin/index.html`.
- Sửa file JS/CSS thì tăng `?v=` trong index.html (riêng game.js: biến SRC trong shuffle.js).
- Test: `node tests/logic.test.js && node tests/api.test.js`.

## Đã kiểm tra (Chromium giả lập, 390x800, 375x600, 1100x620)
Chạy trọn vòng ở 390x800 và 1100x620: mở nắp → đậy → tráo → chọn → hóa đơn → ảnh chia sẻ. Độ dài xương tay không đổi, scale mọi xương = 1.

## Còn lại
- Chưa thử trên iPhone thật/Zalo, chưa nghe thử nhạc.
- `config.js` HTL.API còn rỗng (chế độ thử): cần dán Code.gs vào Google Sheet, triển khai web app, dán link /exec.
- Chưa có ảnh quà thật: tải lên ở trang admin. Tên quà còn lấy từ game Giáng Sinh.
- Tài nguyên cọp lấy từ GitHub Pages của luutru (HTL.ROOTS).

## Phiên 15/12/2026 (sửa theo video)
- Mũ thần tài bám xương đầu cả vị trí lẫn hướng (tet3d.js placeHat), cánh chuồn nhỏ lại; cọp gật/quay đầu mũ đi theo.
- Decal logo ngực cọp bị polygonOffset kéo lên trước nắp → đã giảm (-1) trong patchTiger; nắp dời về phía trước 0,25 và thân cọp lùi thêm 0,23 (paws.js) nên áo không che nắp. Không co giãn bộ phận nào.
- Bỏ chữ Hán: emoji 🧧 (có chữ 福) thay bằng lì xì vẽ CSS (.lx) và 🌼/🎉 trong chú thích + ảnh chia sẻ.
- Màu cọp cam vàng ấm hơn (shader chỉ đổi lông vàng, giữ yếm xanh và mõm trắng); lồng đèn 3D có gân, nắp vàng, tua rua; lồng đèn góc màn hình là SVG thay emoji 🏮.

## Phiên 15/12/2026 (cảnh mở đầu hoa anh đào → đường làng → cửa hàng 9 Sạch)
- Vào trang: cảnh 3D hoa anh đào rơi nhẹ + nút BẮT ĐẦU CHƠI (hiện ngay, cọp tải ngầm). Bấm nút: máy quay bay dọc đường làng Tết, rẽ vào cửa hàng Bánh Sầu Riêng 9 Sạch, lóe sáng rồi tới bàn tráo ly có cọp (~3 giây).
- `blossom.js`: cây đào/anh đào/mai 3D dựng bằng code (HTBlossom.make). Mỗi cây 3 lần vẽ. Dùng cho đường làng, cửa hàng và cây trong bàn chơi (tet3d.js tree()).
- `intro.js`: cảnh riêng V (dùng chung renderer R). API: HTIntro.init / render(dt) / play() / seek(u) / state(). shuffle.js gọi init sau khi dựng game, render thay R.render(S, cam) khi chưa 'done', play() trước run(info). Lỗi chỗ nào thì state='done' và game chạy như cũ.
- Logo 9 Sạch lấy từ tp9sach-ops.github.io/duanchuaon/assets/logo-9sach.webp (không tải được thì vẽ chữ 9 SẠCH). Biển Bánh Sầu Riêng / Chi nhánh Cần Thơ lấy theo store9sach.js của duanchuaon; Tách Hoa xanh bên kia đường.
- Máy quay: đường cong ở hàm aim() (PP, LL), thời gian FLY = 3.1 giây. Muốn dài/ngắn đổi FLY.
- `ui.css` (nạp sau tet.css): nút vàng kim, thông báo xuống dòng (#msg.msg white-space:normal) nên chữ dài không bị cắt.
- Sửa theo video: nắp gần cọp hơn (z -.4 đến -.55), tay không chìm vào ngực (window.__T lean .4, dz .3 trong shuffle.js), mũ che kín trán (HAT_Y .85, HAT_S 1.02), bỏ emoji trên nút và chữ thông báo.
- 3 file glb cây anh đào bạn gửi (sakura_tree_01 low poly 2,2MB; cherry_blossoms 20MB / 675 nghìn tam giác) chưa dùng trực tiếp vì quá nặng cho điện thoại; cây trong game dựng bằng code theo phong cách low-poly đó. Nếu muốn dùng đúng model sakura_tree_01 thì cần GLTFLoader + đưa file lên repo (2,2MB).
- Đã chụp thử trên Chromium giả lập 390x700 và 1100x620; chưa thử iPhone/Zalo thật, chưa nghe nhạc.

## Phiên 15/12/2026 – mục 2-4 (đã xong) + bỏ sao/hoa rơi
- Vào bàn: cọp đứng yên, nắp đang đậy, không nhảy. Bấm BẮT ĐẦU TRÁO: cọp dùng tay mở nắp (HTPaw.open) → cho xem 1,6 giây → đậy → tráo.
- Nắp, dĩa, quà ở cảnh riêng vẽ SAU cọp (shuffle.js HTTopScene/HTTopRender) nên thân, áo, tay không che được. Đừng S.add() nắp trở lại.
- Nắp scale .57, hàng dọc cách nhau 1,36 (không chồng mép). Khi tráo một nắp vòng ra trước, một nắp vòng ra sau.
- Chỉ tráo hai nắp cạnh nhau, không lặp cặp vừa tráo (paws.js plan). 16 nhịp .75→.17 giây, rồi 20 nhịp .15→.07 giây (FAST).
- tet.js: bỏ sao, hoa, đồng xu emoji rơi; chỉ còn 10 lì xì và cánh hoa 3D.

## Phiên 15/12/2026 – tay, cây anh đào, bảng tên, đếm 5 giây
- Mất tay: khuỷu đưa ra ngoài/trước, bàn tay ở trên núm nắp, thân dịch tới ±2.15 (paws.js). Chỉ xoay xương và tịnh tiến thân.
- Cây sau lưng cọp: sakura.js + sakura.bin + sakura-*.webp, chuyển từ model sakura_tree_01 (CC BY 4.0, ghi công trong README). Đặt trong tet3d.js build().
- Bảng tên: ui.css (.top .hd), phông Baloo 2 để trong repo (title-*.woff2).
- Chọn nắp: dem.js, 5 giây, tích tắc, nhạc đua vẫn chạy; hết giờ tự mở nắp ngẫu nhiên (quà vẫn theo tỷ lệ admin). Nối qua shuffle.js.
- Đã thử giả lập: nhánh hết giờ → mở nắp → màn nhập hóa đơn. Chưa thử tự bấm chọn sau thay đổi này, chưa nghe âm thanh.

## Phiên 15/12/2026 (chiều) – thân dính bàn, chậu lớn, trang trí Tết
- NGUYÊN NHÂN thân cọp dính bàn: dz .55 đẩy thân cọp (z -0,9) đúng mép sau mặt bàn (z0 -0,95). Đã sửa: dời cả BÀN và 5 NẮP tới trước 0,45 (shuffle.js, mảng P: p z +.45, z0 -.5, z1 1.45), dz về .1 (start.js + shuffle.js). Khoảng cách thân → nắp, độ với tay giữ nguyên nên tay không phải kéo dài.
- `deco.js` (mới, nạp trước tet3d.js, tet3d.js build() gọi HTDeco.init/build/frame): HTDeco.pot(r) chậu gốm đỏ hoa văn sen vàng + đế son + đồng xu; câu đối 2 bên (chữ Việt, không chữ Hán); 2 dây pháo; dây đèn lồng nhỏ + đèn nháy; 2 chậu quất. Hỏng phần nào chỉ bỏ phần đó.
- start.js: chậu cây anh đào dùng HTDeco.pot (r = cao cây × .12) và nâng gốc cây lên mặt đất trong chậu. tet3d.js tree(): chậu cây mai cũng dùng HTDeco.pot.
- Đã chụp thử Chromium giả lập 1100x620 và 390x800 (three r128 cài từ npm, API Apps Script giả lập). Tải được cọp thật từ luutru bị chặn trong môi trường thử nên chỉ thấy cọp dự phòng 2D: CHƯA nhìn được thân/tay cọp thật sau khi dời bàn, cần xem trên điện thoại.
- Google Sheets: config.js đã có link /exec; Code.gs lưu ảnh tối đa 45.000 ký tự (giới hạn ô 50.000), admin tự thu nhỏ ảnh dưới 44.000. Chưa thử lưu ảnh thật qua admin.
- Việc nên làm tiếp: xem tay khi tráo trên điện thoại (nếu tay còn sát thân, tăng vị trí tay hoặc cho thân chồm tới theo z trong paws.js body()); chỉnh vị trí/kích thước trang trí trong deco.js build().

## Phiên 15/12/2026 (16h) – tốc độ, tay chạm nắp, quà hiện ngoài nắp
- TỐC ĐỘ (start.js khối "Vá thêm game.js", shuffle.js P, index.html): (1) nút BẮT ĐẦU CHƠI bấm được ngay, cảnh bay (FLY 2,2 giây, intro.js) chạy song song với lệnh `play` gửi Apps Script, run() chờ cả hai + `window.__gameReady` (cọp); (2) cấu hình + ảnh quà lưu localStorage `htl_cfgc`, vào lần sau có ngay, máy chủ trả lời sau thì cập nhật; (3) nhạc: thử file trong repo trước, preload none rồi nạp sau khi cọp xong (nhạc tráo nạp khi bấm bắt đầu); (4) phông chữ Google nạp không chặn hiển thị, preload sakura.bin + 2 webp; (5) pixel ratio tối đa 1,5 và tự hạ xuống 1 rồi 0,75 nếu 80 khung đầu trung bình chậm hơn 32ms (hàm qual trong start.js); (6) rút thời gian mở/đậy nắp, tráo (paws.js: wait 260/340, plan .6→.15, FAST 16), xem quà 1,3 giây.
- TAY CHẠM NẮP (paws.js goal): lòng bàn tay đặt đúng lên núm nắp theo vị trí thật của nắp (lift.localToWorld(0,1.04,0)). Nếu tay không với tới, thân chồm tới theo z tối đa 0,25 (p.sl = khoảng thiếu, body() tz). Cần xem trên điện thoại với cọp thật.
- QUÀ NGOÀI NẮP (start.js, vá frame của game.js): khi mở, nắp nhấc lên 3,4 đơn vị, lùi 1,0 và nghiêng ra sau (lift.position/rotation); quà là sprite to (3,5; món trúng 6,4), vẽ đè (depthTest false), nằm dưới nắp, nắp ở giữa vẽ trên cùng; đóng nắp thì nắp hạ xuống choàng lên dĩa còn quà co nhỏ và mờ dần theo s.lv. Chỉnh kích thước ở biến ts, yb.
- Đã chụp thử Chromium giả lập (cọp thật bị chặn nên chỉ có cọp 2D): chưa kiểm được tay thật chạm nắp, cần xem trên điện thoại.

## QUY TẮC (chép nguyên văn vào mọi bản bàn giao)
For the 9 Sạch monthly-archive project (and any long multi-session build): after EVERY reply, attach an updated handoff .md so a fresh session with no memory can continue exactly and in detail; if there isn't room to finish everything, send the handoff first; copy this rule verbatim into every handoff.
