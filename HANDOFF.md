# HANDOFF – Hổ Tráo Ly (minigame2) – chương trình TẾT

## Bối cảnh
Mini game thứ 2 của 9 Sạch, làm theo game Đua Cọp (repo `tp9sach-ops/luutru`). **TUYỆT ĐỐI không sửa luutru**, chỉ đọc. Mọi cập nhật nằm ở repo `tp9sach-ops/minigame2`. Đây là chương trình TẾT (không phải Giáng Sinh).

## Đã làm
- Phiên 1: toàn bộ game (cọp 3D rig từ luutru/tiger sau bàn, 5 nắp inox + dĩa, mở nắp cho xem quà → đậy → tráo chậm→nhanh → khách chọn nắp → cọp mở, pháo giấy, popup quà), `logic.js` + tests, `api.js` (chế độ thử), `Code.gs`, `admin/index.html`.
- Phiên 2: giao diện TẾT bằng lớp ghi đè, KHÔNG viết lại game.js: `tet.css` (nền đỏ-vàng, đèn lồng), `tet.js` (sàn 3D đỏ sẫm bằng cách bọc THREE.MeshStandardMaterial, hoa mai/lì xì rơi thay tuyết), `index.html` (chữ Tết, lời chúc). `tet.js` phải nạp TRƯỚC `game.js`.

## Lưu ý kỹ thuật
- Không chép được `tiger/`, nhạc, logo vào repo: token GitHub không có quyền ghi `.github/workflows` (lỗi 403). Game vẫn chạy vì `HTL.ROOTS` lấy tài nguyên từ GitHub Pages của luutru (`https://tp9sach-ops.github.io/luutru/`). Muốn tự chứa: chép tay thư mục `tiger/`, `logo-data.js`, 2 file mp3 từ luutru vào gốc minigame2.
- Cần bật GitHub Pages cho minigame2 (Settings → Pages → main, root).
- Chưa nối Apps Script (`HTL.API` rỗng = chế độ thử, dữ liệu chỉ lưu trên trình duyệt).

## Chưa làm / cần kiểm tra
- Chưa thử trên trình duyệt thật: hình dáng nắp, vị trí cọp sau bàn, hướng nhìn, độ sáng, màu sàn Tết.
- Tên quà mặc định (Ly nhựa, Gấu bông, Móc khóa, Sữa chua, Bánh ổ size 12) lấy từ game Giáng Sinh; đổi theo quà Tết trong trang admin.

## Quy ước làm việc
- Sửa code theo kiểu tìm-và-thay (patch), không viết lại cả file.
- Sau mỗi phiên luôn gửi prompt bàn giao chi tiết cho phiên sau.
