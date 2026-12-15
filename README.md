# Hổ Tráo Ly – mini game 9 Sạch

Cọp mở 5 nắp đậy thức ăn cho khách xem 5 món quà, đậy lại rồi **tráo vị trí từ chậm đến nhanh**. Khách chọn 1 nắp, cọp mở ra và hiện quà. Tỷ lệ ra quà do **trang admin** điều chỉnh tùy ý.

Dựng từ tài nguyên và cách vận hành của game Đua Cọp (repo `luutru`, chỉ đọc): cọp 3D có xương + logo 9 Sạch, nhạc nền, nhạc lúc tráo, giao diện xanh Giáng Sinh, máy chủ quyết định quà (khách không thể gian lận bằng cách mở lại).

## Mở game
- Bật GitHub Pages: Settings → Pages → Branch `main`, thư mục `/ (root)`.
- Game: `https://tp9sach-ops.github.io/minigame2/` · Admin: `https://tp9sach-ops.github.io/minigame2/admin/`

## Tệp
- `index.html`, `style.css`, `game.js` – giao diện + cảnh 3D (Three.js r128 qua CDN) + luồng chơi
- `logic.js` – bốc thăm theo tỷ lệ, lịch tráo chậm→nhanh, đổi quà ngầm (có test trong `tests/`)
- `api.js` – nối máy chủ; thiếu `HTL.API` thì chạy **chế độ thử** (lưu trên trình duyệt)
- `Code.gs` – backend Google Apps Script (Sheet `Luot_Choi`)
- `admin/index.html` – chỉnh tỷ lệ/tồn kho/tên quà/ảnh quà, xem lịch sử, bấm **Trao quà**
- `config.js` – `API` (link `/exec`) và `ROOTS` (nơi lấy tài nguyên cọp)
- `tiger/`, `logo-data.js`, `*.mp3` – tài nguyên chép từ luutru bằng workflow `.github/workflows/copy-assets.yml`

## Nối máy chủ (để tỷ lệ/lịch sử dùng chung mọi thiết bị)
1. Tạo Google Sheet mới → Tiện ích mở rộng → Apps Script → dán `Code.gs`.
2. Triển khai → Ứng dụng web → Thực thi: **Tôi**, Quyền truy cập: **Bất kỳ ai** → copy link `/exec`.
3. Dán link vào `API` trong `config.js`, commit.
4. (Tùy chọn) Đặt mã admin: Cài đặt dự án → Thuộc tính tập lệnh → `ADMIN_PIN`.

## Quy tắc vận hành
- Máy chủ bốc quà theo tỷ lệ ngay khi khách bấm Bắt đầu; nắp khách chọn sẽ chứa đúng quà đó (đổi ngầm dưới nắp).
- Tỷ lệ là trọng số tùy ý; quà có tồn kho = 0 tự không ra. Kho chỉ trừ khi admin bấm **Trao quà**.
- Mỗi số hóa đơn chơi 1 lần (admin có thể tắt yêu cầu hóa đơn). Không có SĐT thì khách nhập `999`.
- Chạy test: `node tests/logic.test.js && node tests/api.test.js`.

## Ghi công
- Cây hoa anh đào: "Sakura Tree 01 - Low Poly Model" của Jogoss, giấy phép CC BY 4.0 (https://sketchfab.com/3d-models/sakura-tree-01-low-poly-model-147ae7d0d332456a99ec6195e9b0cd4f).
- Phông bảng tên: Baloo 2 (SIL OFL).
