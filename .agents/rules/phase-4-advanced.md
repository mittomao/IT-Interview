# Phase 4 Advanced Features Rules

## 1. Cá nhân hóa theo JD / CV
- Hỗ trợ dán văn bản trực tiếp hoặc tải lên file `.txt`, `.md`, `.pdf` (tối đa `4MB`).
- File `.pdf` được gửi trực tiếp dạng `inlineData` (`application/pdf`) sang Gemini API ở server (`POST /api/interview/parse-document`) để trích xuất tóm tắt kỹ năng, kinh nghiệm và yêu cầu công việc.
- Nội dung `jobDescription` và `cvSummary` được lưu vào bảng `Interview` để dùng xuyên suốt buổi phỏng vấn (kể cả khi resume buổi `in_progress`).

## 2. Code Editor tích hợp
- Sử dụng `@uiw/react-codemirror` hỗ trợ `TypeScript`, `JavaScript`, `Python`, `Java`, `SQL`, `Go`.
- Code gửi kèm câu trả lời được lưu vào `Message.codeSnippet` và `Message.codeLanguage`, đồng thời chèn vào prompt của AI Tech Leader & AI Người chấm để review logic, bug, edge case và độ phức tạp.

## 3. Hỗ trợ Voice (Web Speech API)
- Sử dụng `SpeechRecognition` (`vi-VN`) cho nhập liệu giọng nói và `speechSynthesis` để đọc câu hỏi của Tech Leader.
- Luôn kiểm tra hỗ trợ trình duyệt (`typeof window !== "undefined"`) và hiển thị trạng thái fallback nhẹ nhàng nếu trình duyệt không hỗ trợ.
