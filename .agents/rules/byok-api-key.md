# BYOK (Bring Your Own Key) — Quy ước bảo mật & Chế độ linh hoạt

## 1. Cách lưu & truyền API Key (Cách 1)
- API Key của người dùng lưu ở `localStorage` (`it_interview_gemini_key`) trên trình duyệt, **không lưu vào PostgreSQL**.
- Mọi lời gọi AI từ client đều gửi qua Next.js Server kèm HTTP header `x-gemini-api-key`.
- Tuyệt đối không ghi giá trị API Key vào `console.log` / `console.error` hoặc response lỗi.

## 2. Chế độ linh hoạt (Hybrid) & Cờ `ALLOW_DEFAULT_GEMINI_KEY`
- Thứ tự ưu tiên key ở server:
  1. Key người dùng gửi qua header `x-gemini-api-key` (nếu có và khác rỗng).
  2. `GEMINI_API_KEY` mặc định trong biến môi trường server (chỉ khi `ALLOW_DEFAULT_GEMINI_KEY !== "false"`).
- Khi `ALLOW_DEFAULT_GEMINI_KEY=false`, server bắt buộc người dùng tự nhập API Key cá nhân; endpoint `GET /api/ai/status` trả `{ defaultKeyEnabled }` để UI hiển thị trạng thái tương ứng.

## 3. Xử lý lỗi API Key không hợp lệ
- Bắt riêng các lỗi `API_KEY_INVALID`, `401`, `403`, `PERMISSION_DENIED` để trả thông báo tiếng Việt rõ ràng thay vì fallback vô ích qua các model khác.
