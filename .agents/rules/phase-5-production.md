# Phase 5 Production Readiness Rules

## 1. Rate Limiting cho các API tốn tài nguyên AI
- Áp dụng `checkRateLimit` tại `/api/interview/chat` (20 req/phút), `/api/interview/evaluate` (10 req/phút) và `/api/interview/parse-document` (8 req/phút).
- Khi vượt ngưỡng, trả HTTP `429` kèm header `Retry-After` và thông báo tiếng Việt rõ ràng.

## 2. Chống mất dữ liệu & Phục hồi lỗi
- Phòng phỏng vấn tự động lưu nháp câu trả lời và code vào `localStorage` theo `interviewId`, xóa ngay khi gửi thành công.
- Khi lượt gọi AI (`/chat` hoặc `/evaluate`) thất bại, hiển thị nút **"Thử lại"** để gửi lại đúng lượt đó mà không bắt ứng viên nhập lại.

## 3. Kiểm thử & Error Boundaries
- Duy trì unit test bằng `node --test` (`npm test`) cho `src/lib/scoring/rubric.ts` và `src/lib/validators/interview.ts`.
- Cung cấp `src/app/error.tsx` và `src/app/not-found.tsx` bằng tiếng Việt.

## 4. Trải nghiệm nâng cao (Timer, Export, Khôi phục phiên)
- Phòng phỏng vấn hiển thị đồng hồ đếm thời gian buổi phỏng vấn (`MM:SS`).
- Báo cáo cuối buổi hỗ trợ tải xuống định dạng Markdown (`.md`) và In / Lưu PDF (`window.print()`).
- Trang `/history` cung cấp **Mã khôi phục phiên** (`guestToken`) và form khôi phục qua `POST /api/session/recover` (có rate limit `10 req/phút`).
