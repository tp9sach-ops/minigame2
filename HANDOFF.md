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
