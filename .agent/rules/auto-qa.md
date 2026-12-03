---
trigger: manual
---

# Quy tắc Tự động Kiểm thử & Tối ưu Giao diện (Auto-QA & UI/UX)

Mỗi khi thực hiện bất kỳ thay đổi nào đối với mã nguồn HTML, CSS hoặc JavaScript trong dự án "Web học tiếng Trung", Agent BẮT BUỘC phải tự động chạy quy trình kiểm thử khép kín sau trước khi báo cáo hoàn thành (không cần hỏi xác nhận từ người dùng giữa chừng):

## 1. Khởi chạy & Kiểm tra lỗi Runtime (Auto-Debug)
- Mở terminal tích hợp và chạy một local server tĩnh (ưu tiên `npx serve . -l 8080` hoặc `python -m http.server 8080`).
- Sử dụng Browser Subagent mở địa chỉ `http://localhost:8080`.
- Kiểm tra Console logs và Network tab: đảm bảo không có bất kỳ lỗi JavaScript (`Uncaught TypeError`, `ReferenceError`...) hay lỗi tải tài nguyên nào.
- Tự động thao tác kiểm thử toàn diện các luồng chính:
  - Chuyển đổi qua lại giữa 4 tab: Kho Từ Vựng, Ôn Tập Hán Tự, Kho Ngữ Pháp, Ôn Tập Ngữ Pháp.
  - Mở và đóng các Modal (API Key, Đồng bộ Gist, Nhập hàng loạt, AI trích xuất, Chi tiết Hán tự, Quản lý chủ đề).
  - Chạy thử các chế độ ôn tập: Trắc nghiệm, Tự luận, Flashcard, Luyện viết tay và Đếm ngược thời gian.
  - Bật/tắt chế độ Sáng / Tối (Dark Mode).
- Nếu phát hiện bất kỳ lỗi logic hoặc nút bấm không hoạt động, tự động phân tích nguyên nhân, sửa code và tải lại trang để kiểm tra lại.

## 2. Đánh giá & Tối ưu Giao diện (UI/UX Audit)
- Kiểm tra hiển thị trực quan trên cả 2 kích thước màn hình:
  - Desktop (`1280x800`)
  - Mobile (`390x844`)
- Rà soát và tự động sửa các lỗi thẩm mỹ nếu có:
  - Chữ bị tràn khung, nút bấm bị ép méo hoặc chồng lấn trên màn hình điện thoại.
  - Khoảng cách padding/margin chưa cân đối giữa các thẻ.
  - Độ tương phản màu chữ và nền chưa rõ ràng khi bật Dark Mode.

## 3. Hoàn tất & Báo cáo (Verification)
- Xác nhận trang web hoạt động mượt mà với 0 lỗi Console trên cả Desktop và Mobile.
- Tắt tiến trình local server đang chạy ở terminal để giải phóng cổng.
- Xuất ra bản tóm tắt (Artifact) nêu rõ: các bug đã tự phát hiện và sửa (nếu có), các điểm giao diện đã tinh chỉnh kèm ảnh chụp màn hình kiểm chứng.