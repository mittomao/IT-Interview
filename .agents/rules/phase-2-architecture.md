# Phase 2 Architecture & Rules — MVP Lõi

## 1. Cấu trúc 5 vòng phỏng vấn
1. `1` — **Warm-up:** Làm quen, bối cảnh kinh nghiệm và dự án tiêu biểu.
2. `2` — **Kiến thức nền:** Nền tảng cốt lõi theo vị trí (ngôn ngữ, CTDL, mạng, CSDL...).
3. `3` — **Chuyên sâu:** Kiến trúc, tối ưu hiệu năng, bảo mật, quyết định kỹ thuật.
4. `4` — **Problem Solving:** Phân tích bài toán, debug, thiết kế giải pháp và trade-off.
5. `5` — **Soft Skill:** Giao tiếp, teamwork, xử lý xung đột, tiếp nhận feedback.

Mỗi vòng mặc định gồm **2 câu hỏi chính** (có thể kèm câu hỏi đào sâu thích ứng).

## 2. Cơ chế độ khó thích ứng
AI Tech Leader trả về hành động điều chỉnh sau mỗi lượt đánh giá câu trả lời:
- `increase`: Trả lời chính xác, rõ ràng → tăng độ khó, thêm ràng buộc.
- `probe`: Đúng hướng nhưng chung chung → hỏi đào sâu (*tại sao / như thế nào*).
- `decrease`: Lúng túng hoặc sai cốt lõi → hạ độ khó, chia nhỏ vấn đề.
- `maintain`: Giữ nguyên độ khó hiện tại.

## 3. Hai chế độ phỏng vấn & Đánh giá câu trả lời
- **`answerAssessment` (`"correct" | "partial" | "incorrect" | null`):** AI Tech Leader bắt buộc phân loại trung thực chất lượng câu trả lời vừa rồi trước khi phản hồi; tuyệt đối không dùng câu xã giao, khen ngợi sáo rỗng hoặc an ủi dư thừa (như *"không sao cả"*, *"tuyệt vời"*, *"rất tốt"*), giữ văn phong khách quan như phỏng vấn thật.
- **Mock Interview (`mock`):** Không gợi ý (`hint = null`), không đáp án mẫu (`sampleAnswer = null`), không phản hồi từng câu (`turnFeedback = null`, `answerAssessment = null` khi trả về client); phản ứng thực tế bằng cách hỏi xoáy hoặc hạ độ khó, chỉ đánh giá tổng hợp ở cuối buổi.
- **Luyện tập (`practice`):** Trả về `answerAssessment`, `turnFeedback` (chỉ rõ đúng/sai, lỗi hiểu nhầm và lý do), `sampleAnswer` (đáp án mẫu tham khảo) và `hint` (gợi ý cho câu hỏi mới).

## 4. Nguyên tắc Dual-AI (Server-only) & Đa dạng câu hỏi
- **Lượt 1 (`POST /api/interview/chat`):** Chỉ gọi AI vai **Tech Leader** (`temperature: 0.75`), kết hợp kho chủ đề hạt giống (`src/lib/ai/topics.ts`) và `getRecentLeaderQuestions` từ PostgreSQL để tránh lặp câu hỏi giữa các phiên; trả JSON được validate bằng `leaderTurnResponseSchema` (Zod).
- **Lượt 2 (`POST /api/interview/evaluate`):** Chỉ gọi AI vai **Người chấm** (`temperature: 0.2`), đọc toàn bộ transcript và trả JSON được validate bằng `evaluatorAiOutputSchema` (Zod).
- Điểm tổng (`0 - 100`) và mức sẵn sàng (`Pass >= 70`, `Borderline 55-69`, `Fail < 55`) được **tính lại ở server** bằng `src/lib/scoring/rubric.ts` theo trọng số của `level` để đảm bảo chính xác tuyệt đối.
