# HANDOFF – Hổ Tráo Ly (minigame2)

## Bối cảnh
Mini game thứ 2 của 9 Sạch, làm theo game Đua Cọp (repo `tp9sach-ops/luutru`). **TUYỆT ĐỐI không sửa luutru**, chỉ đọc. Mọi cập nhật nằm ở repo `tp9sach-ops/minigame2`.

## Đã làm (phiên 1)
- Toàn bộ game: cọp 3D (rig từ luutru/tiger) đứng sau bàn, 5 nắp inox + dĩa, mở nắp cho xem quà → đậy → tráo chậm→nhanh (cuối cuộc tráo 2 cặp cùng lúc) → khách chọn nắp → cọp mở, pháo giấy, popup quà.
- Bố cục tự đổi: màn ngang 1 hàng, màn dọc 3 hàng (2-2-1).
- `logic.js` (bốc quà, lịch tráo, đổi quà ngầm) + tests; `api.js` có chế độ thử; `Code.gs` backend; `admin/index.html`.
- Tài nguyên cọp/nhạc/logo: nạp từ bản chép trong repo, thiếu thì lấy từ GitHub Pages của luutru (`HTL.ROOTS`). Workflow `copy-assets.yml` chép hẳn vào repo.

## Chưa làm / cần kiểm tra
- Chưa thử trên trình duyệt thật (chỉ test logic + chạy giả lập luồng): xem lại hình dáng nắp, vị trí cọp sau bàn, hướng nhìn của cọp (`look`), độ sáng.
- Chưa nối Apps Script thật (`HTL.API` đang rỗng = chế độ thử).
- Poster/QR theo cửa hàng chưa làm (game Đua Cọp có, game này chưa yêu cầu).

## Quy ước làm việc
- Sửa code theo kiểu tìm-và-thay (patch), không viết lại cả file.
- Sau mỗi phiên luôn gửi prompt bàn giao chi tiết cho phiên sau.
