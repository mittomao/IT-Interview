# PROJECT.md — Ứng dụng Web Luyện Phỏng Vấn IT với AI

> **Trạng thái tài liệu:** Bản thiết kế kiến trúc khởi tạo (chưa triển khai code).

---

## 1. Tổng quan dự án

### 1.1. Mục tiêu
Xây dựng ứng dụng web hỗ trợ ứng viên luyện tập phỏng vấn kỹ thuật (IT) với AI đóng vai **Tech Leader**. Mục tiêu cốt lõi của sản phẩm là **giúp ứng viên tiến bộ qua từng buổi luyện tập**, không phải công cụ sàng lọc hay đánh giá tuyển dụng.

### 1.2. Người dùng mục tiêu
- Ứng viên ngành IT đang chuẩn bị phỏng vấn (sinh viên mới ra trường, Fresher, Junior, Middle, Senior muốn ôn luyện hoặc chuyển vị trí).
- Người học lập trình muốn kiểm tra lỗ hổng kiến thức và rèn luyện kỹ năng trả lời phỏng vấn bằng tiếng Việt.

### 1.3. Vấn đề giải quyết
- **Thiếu môi trường thực hành sát thực tế:** Tự đọc câu hỏi mẫu không tạo được áp lực và phản xạ như khi đối đáp với Tech Leader.
- **Thiếu phản hồi có cấu trúc:** Ứng viên thường không biết mình trả lời yếu ở điểm nào (kiến thức nền, tư duy giải quyết vấn đề, hay cách diễn đạt).
- **Câu hỏi tĩnh, không thích ứng:** Bộ câu hỏi cố định không điều chỉnh được độ khó theo năng lực thực tế của ứng viên trong buổi phỏng vấn.
- **Khó theo dõi sự tiến bộ:** Thiếu lịch sử đánh giá chuẩn hóa để nhìn lại điểm mạnh/yếu qua nhiều lần luyện tập.

---

## 2. Hai chế độ phỏng vấn

Ứng dụng cung cấp 2 chế độ phục vụ các nhu cầu luyện tập khác nhau:

| Đặc điểm | Chế độ Mock Interview (Phỏng vấn thử) | Chế độ Luyện tập (Practice) |
| :--- | :--- | :--- |
| **Tính chất** | Mô phỏng buổi phỏng vấn thật | Học và cải thiện từng bước |
| **Gợi ý (Hint)** | Không có gợi ý trong lúc trả lời | Có nút xem gợi ý định hướng khi bí |
| **Đáp án mẫu** | Không hiển thị trong buổi | Có thể xem đáp án mẫu / khung trả lời chuẩn |
| **Thời điểm phản hồi** | Tổng hợp và phản hồi chi tiết ở **cuối buổi** | Phản hồi ngắn gọn **ngay sau từng câu trả lời**, kèm tổng kết cuối buổi |
| **Mục đích phù hợp** | Kiểm tra mức độ sẵn sàng thực tế | Ôn kiến thức, làm quen dạng câu hỏi và cách trả lời |

---

## 3. Luồng người dùng (User Flow)

Luồng trải nghiệm khép kín gồm 5 bước chính:

```text
[1. Thiết lập] ──> [2. Phỏng vấn] ──> [3. Báo cáo] ──> [4. Ôn tập] ──> [5. Luyện lại]
      ▲                                                                      │
      └──────────────────────────────────────────────────────────────────────┘
```

1. **Thiết lập:** Ứng viên chọn chế độ (Mock Interview / Luyện tập), vị trí/chuyên môn, cấp độ (level) và các tùy chọn buổi phỏng vấn.
2. **Phỏng vấn:** AI Tech Leader dẫn dắt qua 5 vòng hỏi-đáp, tự động điều chỉnh độ khó theo chất lượng câu trả lời.
3. **Báo cáo:** Sau khi kết thúc, hệ thống gọi AI Người chấm để tổng hợp điểm số từng tiêu chí, nhận xét chi tiết và kết luận mức sẵn sàng (`Pass` / `Borderline` / `Fail`).
4. **Ôn tập:** Ứng viên xem lại lịch sử hội thoại, điểm từng câu hỏi, điểm yếu cần cải thiện và đáp án/hướng dẫn tham khảo.
5. **Luyện lại:** Tạo buổi mới dựa trên mục tiêu cải thiện (hoặc thử lại với cấp độ/chế độ khác) để theo dõi sự tiến bộ.

---

## 4. Cấu trúc 5 vòng phỏng vấn & Cơ chế thích ứng

### 4.1. Cấu trúc 5 vòng phỏng vấn

Mỗi buổi phỏng vấn được tổ chức tuần tự qua 5 vòng:

| Thứ tự | Tên vòng | Mục tiêu đánh giá |
| :---: | :--- | :--- |
| **1** | **Warm-up** | Tạo tâm lý thoải mái, nắm bối cảnh kinh nghiệm, dự án tiêu biểu và định hướng của ứng viên. |
| **2** | **Kiến thức nền** | Kiểm tra nền tảng cốt lõi (ngôn ngữ lập trình, cấu trúc dữ liệu, hệ điều hành, mạng, CSDL...) phù hợp vị trí. |
| **3** | **Chuyên sâu** | Đi sâu vào công nghệ chính, kiến trúc hệ thống, tối ưu hiệu năng, bảo mật, hoặc các quyết định kỹ thuật thực tế. |
| **4** | **Problem Solving** | Đánh giá tư duy phân tích bài toán, xử lý tình huống thực tế (debug, thiết kế giải pháp, trade-off). |
| **5** | **Soft Skill** | Đánh giá khả năng giao tiếp, làm việc nhóm, giải quyết xung đột, tiếp nhận feedback và thái độ nghề nghiệp. |

### 4.2. Cơ chế độ khó thích ứng (Adaptive Difficulty)

AI Tech Leader đánh giá chất lượng câu trả lời ngay trong ngữ cảnh hội thoại để quyết định bước tiếp theo:

- **Tăng độ khó:** Khi ứng viên trả lời chính xác, rõ ràng và có chiều sâu → chuyển sang câu hỏi nâng cao hơn, thêm ràng buộc (scale, edge case, hiệu năng).
- **Hỏi đào sâu (Follow-up / Probe):** Khi câu trả lời đúng hướng nhưng còn chung chung hoặc thiếu giải thích *"tại sao"* → đặt câu hỏi xoáy vào chi tiết để kiểm tra mức độ hiểu bản chất.
- **Hạ độ khó:** Khi ứng viên trả lời sai cốt lõi, lúng túng hoặc bỏ qua → chuyển về câu hỏi nền tảng hơn hoặc chia nhỏ vấn đề để giữ nhịp buổi phỏng vấn và giúp ứng viên bộc lộ phần kiến thức đã có.

---

## 5. Hệ thống chấm điểm & Mức sẵn sàng

### 5.1. Năm tiêu chí chấm điểm

| Tiêu chí | Trọng số mặc định | Nội dung đánh giá chính |
| :--- | :---: | :--- |
| **Kiến thức chuyên môn** | **35%** | Độ chính xác, chiều sâu và sự hệ thống của kiến thức kỹ thuật. |
| **Giải quyết vấn đề** | **25%** | Tư duy phân tích, tách nhỏ bài toán, đánh giá trade-off và xử lý tình huống. |
| **Kinh nghiệm thực tế** | **15%** | Mức độ gắn kết lý thuyết với dự án thật, bài học thực chiến. |
| **Giao tiếp** | **15%** | Khả năng diễn đạt mạch lạc, súc tích, trả lời đúng trọng tâm. |
| **Thái độ** | **10%** | Sự cầu thị, trung thực khi chưa biết, tinh thần học hỏi và hợp tác. |
| **Tổng** | **100%** | |

> **Lưu ý về trọng số theo Level:** Bảng trên là trọng số chuẩn tham chiếu. Hệ thống cho phép **điều chỉnh trọng số linh hoạt theo từng cấp độ** (ví dụ: ở cấp độ Junior/Fresher có thể tăng tỷ trọng *Kiến thức chuyên môn* và *Thái độ*, giảm *Kinh nghiệm thực tế*; ở cấp độ Senior có thể tăng *Giải quyết vấn đề* và *Kinh nghiệm thực tế*).

### 5.2. Phân loại mức sẵn sàng

Điểm tổng kết được tính trên thang `0 - 100`:

| Mức sẵn sàng | Ngưỡng điểm | Ý nghĩa định hướng cho ứng viên |
| :--- | :---: | :--- |
| **Pass** | `>= 70` | Đạt mức sẵn sàng tốt cho vị trí/level mục tiêu; tiếp tục duy trì và hoàn thiện chi tiết nâng cao. |
| **Borderline** | `55 - 69` | Có nền tảng nhưng còn lỗ hổng hoặc thiếu nhất quán; cần ôn tập các điểm yếu được chỉ ra trước khi phỏng vấn thật. |
| **Fail** | `< 55` | Chưa đáp ứng yêu cầu ở cấp độ hiện tại; cần củng cố lại kiến thức nền và luyện tập thêm ở chế độ Luyện tập. |

---

## 6. Kiến trúc hệ thống

### 6.1. Nguyên tắc tách 2 vai AI (Dual-AI Architecture)

Hệ thống tách biệt hoàn toàn **2 vai trò AI thành 2 lượt gọi API độc lập** trên server để đảm bảo tính khách quan và cấu trúc dữ liệu:

1. **AI Tech Leader (Người phỏng vấn hội thoại):**
   - Nhiệm vụ: Điều phối 5 vòng, đặt câu hỏi tự nhiên, thích ứng độ khó, (và gợi ý/phản hồi nhanh nếu đang ở chế độ Luyện tập).
   - Đầu ra: Nội dung hội thoại tự nhiên + tín hiệu trạng thái vòng/câu hỏi phục vụ điều hướng phiên.
2. **AI Người chấm (Evaluator):**
   - Nhiệm vụ: Đọc toàn bộ transcript buổi phỏng vấn (hoặc từng câu trả lời khi cần chấm chi tiết) để đánh giá khách quan theo rubric 5 tiêu chí.
   - Đầu ra: **JSON có cấu trúc nghiêm ngặt**, được validate bằng **Zod** trước khi lưu vào cơ sở dữ liệu và hiển thị báo cáo.

### 6.2. Luồng xử lý tổng quát (Server-only AI)

```text
[Client (Next.js App Router)]
        │
        │ HTTP / Server Actions / Route Handlers
        ▼
[Next.js Server]
   ├──> Validate request (Zod)
   ├──> Đọc/ghi trạng thái phiên (Prisma -> PostgreSQL)
   ├──> Gọi Gemini API (@google/genai) — CHỈ gọi từ server
   │       ├── Lượt 1: Prompt vai Tech Leader (hội thoại)
   │       └── Lượt 2: Prompt vai Người chấm (trả JSON -> Zod parse)
   └──> Trả kết quả an toàn về Client
```

---

## 7. Tech Stack cố định

| Thành phần | Công nghệ lựa chọn | Vai trò |
| :--- | :--- | :--- |
| **Frontend & Backend Framework** | Next.js (App Router) + TypeScript | Xây dựng UI, Route Handlers / Server Actions, SSR/CSR |
| **Styling** | Tailwind CSS | Thiết kế giao diện responsive, nhất quán |
| **ORM & Database** | Prisma + PostgreSQL | Lưu trữ dữ liệu người dùng, phiên phỏng vấn, tin nhắn, điểm và báo cáo |
| **AI SDK** | Gemini API (`@google/genai`) | Gọi mô hình Gemini **chỉ từ phía server** |
| **Validation** | Zod | Kiểm tra dữ liệu đầu vào API và cấu trúc JSON từ AI Người chấm |
| **Biểu đồ** | Recharts | Trực quan hóa điểm số và tiến bộ theo thời gian (sử dụng ở phase sau) |

---

## 8. Cấu trúc thư mục đề xuất

```text
.
├── prisma/
│   ├── schema.prisma          # Định nghĩa mô hình dữ liệu và kết nối PostgreSQL
│   └── migrations/            # Lịch sử migration cơ sở dữ liệu
├── public/                    # Tài nguyên tĩnh (icon, hình ảnh)
├── src/
│   ├── app/                   # Next.js App Router (pages, layouts, API routes)
│   │   ├── (auth)/            # Nhóm route đăng nhập / đăng ký (khi tích hợp auth)
│   │   ├── interview/         # Luồng thiết lập, phòng phỏng vấn, báo cáo & ôn tập
│   │   ├── history/           # Lịch sử các buổi phỏng vấn và theo dõi tiến bộ
│   │   └── api/               # Route Handlers (xử lý gọi AI, lưu phiên, chấm điểm)
│   ├── components/            # UI components tái sử dụng
│   │   ├── ui/                # Component giao diện cơ bản (button, card, badge...)
│   │   ├── interview/         # Component phòng phỏng vấn, chat, gợi ý, bộ đếm vòng
│   │   └── report/            # Component báo cáo, bảng điểm, biểu đồ (phase sau)
│   ├── lib/                   # Tiện ích và cấu hình dùng chung phía server/client
│   │   ├── ai/                # Client @google/genai, prompt Tech Leader & Người chấm
│   │   ├── db/                # Khởi tạo Prisma Client
│   │   ├── scoring/           # Logic trọng số theo level, phân loại Pass/Borderline/Fail
│   │   └── validators/        # Schema Zod cho API input và JSON output của Người chấm
│   └── types/                 # Định nghĩa kiểu TypeScript dùng chung toàn dự án
├── .env.example               # Mẫu biến môi trường (không chứa secret thật)
├── PROJECT.md                 # Tài liệu kiến trúc và định hướng dự án
└── package.json               # Quản lý dependency và scripts
```

---

## 9. Mô hình dữ liệu dự kiến

> Chỉ liệt kê các bảng và trường chính ở mức thiết kế; chưa viết Prisma schema chi tiết.

| Bảng | Mục đích | Các trường chính dự kiến | Quan hệ |
| :--- | :--- | :--- | :--- |
| **User** | Lưu thông tin ứng viên | `id`, `email`, `name`, `createdAt`, `updatedAt` | 1-N với `Interview` |
| **Interview** | Đại diện một buổi phỏng vấn | `id`, `userId`, `mode` (mock / practice), `role`, `level`, `currentRound`, `status`, `startedAt`, `endedAt` | Thuộc `User`; 1-N với `Message`, `QuestionResult`; 1-1 với `Report` |
| **Message** | Lưu từng lượt hội thoại hỏi-đáp | `id`, `interviewId`, `sender` (leader / candidate / system), `round`, `content`, `hintUsed`, `createdAt` | Thuộc `Interview` |
| **QuestionResult** | Đánh giá chi tiết theo từng câu hỏi | `id`, `interviewId`, `round`, `questionSummary`, `difficultyLevel`, `score`, `feedback`, `sampleAnswer`, `createdAt` | Thuộc `Interview` |
| **Report** | Báo cáo tổng kết cuối buổi | `id`, `interviewId`, `totalScore`, `readiness` (Pass / Borderline / Fail), `criteriaScores` (5 tiêu chí), `strengths`, `weaknesses`, `recommendations`, `createdAt` | Thuộc `Interview` (1-1) |

---

## 10. Roadmap 5 Phase

| Phase | Tên Phase | Mục tiêu & Hạng mục chính |
| :---: | :--- | :--- |
| **P1** | **Nền tảng** | Khởi tạo Next.js + TypeScript strict + Tailwind CSS, cấu hình Prisma + PostgreSQL, thiết lập Zod, tích hợp SDK `@google/genai` phía server, chuẩn hóa xử lý lỗi và biến môi trường. |
| **P2** | **MVP lõi** | Luồng Thiết lập → Phỏng vấn 5 vòng (thích ứng độ khó) → Báo cáo cuối buổi; hỗ trợ đủ 2 chế độ (Mock Interview & Luyện tập); tách 2 vai AI (Tech Leader & Người chấm trả JSON validate bằng Zod). |
| **P3** | **Lưu trữ và tiến bộ** | Lưu lịch sử các buổi phỏng vấn vào PostgreSQL, màn hình Ôn tập chi tiết từng câu, theo dõi tiến bộ qua nhiều buổi với biểu đồ Recharts, hỗ trợ luồng Luyện lại theo điểm yếu. |
| **P4** | **Nâng cao** | Cá nhân hóa câu hỏi theo JD/CV tải lên, tích hợp Code Editor cho vòng kỹ thuật/Problem Solving, hỗ trợ giao tiếp bằng giọng nói (Voice). |
| **P5** | **Hoàn thiện và deploy** | Tối ưu hiệu năng, bảo mật, kiểm thử toàn diện (E2E/API), hoàn thiện UX tiếng Việt và triển khai production. |

---

## 11. Quy ước code

- **TypeScript Strict:** Bật `strict: true` trong `tsconfig.json`, hạn chế tối đa `any`, định nghĩa kiểu rõ ràng cho dữ liệu API và AI output.
- **Đặt tên rõ ràng:** Tên biến, hàm, component và file thể hiện đúng ngữ nghĩa nghiệp vụ (ví dụ: `evaluateInterview`, `leaderPrompt`, `QuestionResult`).
- **Không hard-code secret:** Mọi API key (như `GEMINI_API_KEY`), chuỗi kết nối DB đều đọc từ biến môi trường; không commit `.env` lên Git.
- **Xử lý lỗi cho mọi lệnh gọi API:** Bọc `try/catch` đầy đủ cho cả Route Handler/Server Action và lời gọi `@google/genai` + `zod.parse`; trả thông báo lỗi thân thiện bằng tiếng Việt cho UI và log chi tiết ở server.
- **Comment ngắn gọn bằng tiếng Việt:** Giải thích lý do (*tại sao*) ở các đoạn logic phức tạp, quy tắc chấm điểm hoặc ràng buộc prompt; tránh comment thừa lặp lại code.

---

## 12. Ngôn ngữ giao diện

- Toàn bộ giao diện người dùng (nhãn, nút bấm, hướng dẫn, thông báo lỗi), nội dung hội thoại của AI Tech Leader và báo cáo từ AI Người chấm sử dụng **tiếng Việt** làm ngôn ngữ chính.
- Các thuật ngữ kỹ thuật IT phổ biến (như *API, Database, Cache, Race condition, Mock Interview, Pass/Borderline/Fail*) có thể giữ nguyên tiếng Anh chuyên ngành để đảm bảo tự nhiên và chính xác.

---

## 13. Ngoài phạm vi MVP

Các tính năng sau **chưa triển khai trong MVP** (sẽ cân nhắc ở Phase 4 hoặc các giai đoạn mở rộng sau):
- Phỏng vấn bằng giọng nói (Voice / Speech-to-Text / Text-to-Speech).
- Trình soạn thảo và chạy code trực tiếp (Code Editor / Sandbox).
- Tải lên và phân tích JD/CV để sinh bộ câu hỏi tùy biến.
- Hỗ trợ đa ngôn ngữ (chuyển đổi giao diện/phỏng vấn sang tiếng Anh hoặc ngôn ngữ khác).
- Hệ thống thanh toán, gói cước (Subscription / Billing).

---

## 14. Câu hỏi mở

Các điểm cần làm rõ thêm trước khi bước vào giai đoạn thiết kế chi tiết và triển khai code:

1. **Danh sách vị trí (Role) và cấp độ (Level) hỗ trợ ban đầu:** MVP sẽ hỗ trợ những vị trí nào (ví dụ: Frontend, Backend, Fullstack, Mobile, QA, DevOps...) và thang level cụ thể gồm những mức nào (Intern, Fresher, Junior, Middle, Senior)?
2. **Bảng trọng số chi tiết theo từng Level:** Cần chốt bộ trọng số cụ thể cho từng level khi thay đổi so với bộ mặc định (35 / 25 / 15 / 15 / 10).
3. **Độ dài buổi phỏng vấn:** Mỗi vòng phỏng vấn nên giới hạn khoảng bao nhiêu câu hỏi hoặc thời lượng tối đa bao nhiêu phút để tránh buổi phỏng vấn quá dài hoặc quá ngắn?
4. **Cơ chế định danh người dùng ở P2 (MVP):** Ở MVP lõi, người dùng có cần đăng nhập/đăng ký tài khoản ngay không, hay cho phép dùng thử dạng phiên ẩn danh (Guest session) trước rồi mới gắn Auth ở P3?
5. **Lựa chọn model Gemini cụ thể:** Sẽ dùng cùng một model Gemini cho cả Tech Leader và Người chấm, hay tách model (ví dụ: model phản hồi nhanh cho hội thoại Tech Leader và model suy luận sâu hơn cho Người chấm)?
6. **Chính sách xử lý khi ứng viên bỏ dở buổi phỏng vấn:** Nếu ứng viên thoát giữa chừng (chưa qua đủ 5 vòng), hệ thống có cho phép chấm điểm phần đã trả lời, lưu nháp để làm tiếp, hay chỉ đánh dấu trạng thái hủy?
