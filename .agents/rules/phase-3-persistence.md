# Phase 3 Persistence & Progress Rules

## 1. Định danh người dùng (Guest Session)
- Sử dụng HTTP-only cookie (`it_interview_guest`) lưu `guestToken` (UUID) ánh xạ 1-1 với bản ghi `User` trong PostgreSQL.
- Khi user gọi API tạo/xem buổi phỏng vấn lần đầu mà chưa có cookie, server tự tạo `User` mới và gắn cookie vào response.

## 2. Vòng đời phiên phỏng vấn trong PostgreSQL
- **`in_progress`:** Tạo khi bấm "Bắt đầu phỏng vấn"; mỗi lượt hỏi-đáp được ghi vào `Message` kèm cập nhật `currentRound` và `difficulty`. User có thể quay lại làm tiếp hoặc chấm điểm phần đã trả lời.
- **`completed`:** Cập nhật trong cùng transaction khi AI Người chấm trả kết quả hợp lệ → lưu `Report` (1-1) và `QuestionResult[]` (1-N).

## 3. Luyện lại theo điểm yếu
- Khi user bấm "Luyện lại cải thiện điểm yếu" từ báo cáo hoặc trang ôn tập, buổi mới nhận `focusWeaknesses` (danh sách điểm yếu từ `Report`).
- Prompt của AI Tech Leader đưa `focusWeaknesses` vào ngữ cảnh để ưu tiên đặt câu hỏi xoáy vào các mảng còn yếu của ứng viên.

## 4. Thống kê & Biểu đồ (Recharts)
- Toàn bộ điểm tổng, điểm 5 tiêu chí và trạng thái `Pass` / `Borderline` / `Fail` được tổng hợp từ các buổi `completed` của user hiện tại.
