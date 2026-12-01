# Luyện Phỏng Vấn IT

Ứng dụng web hỗ trợ ứng viên ngành IT luyện tập phỏng vấn kỹ thuật cùng **AI Tech Leader**. Hệ thống đặt câu hỏi thích ứng từ dễ đến khó qua 5 vòng phỏng vấn và đánh giá mức độ sẵn sàng (`Pass` / `Borderline` / `Fail`) nhằm giúp ứng viên tiến bộ qua từng buổi luyện tập.

> **Trạng thái hiện tại:** Phase 1 — Nền tảng dự án.

---

## Yêu cầu hệ thống

- **Node.js** `>= 20.x` (khuyến nghị LTS mới nhất)
- **npm** `>= 10.x`
- **PostgreSQL** `>= 15` (cài đặt local hoặc dùng dịch vụ cloud như Supabase, Neon, Railway...)
- Tài khoản Google AI Studio để tạo **Gemini API Key**

---

## Các bước cài đặt và chạy local

1. **Cài đặt thư viện:**
   ```bash
   npm install
   ```

2. **Cấu hình biến môi trường:**
   - Mở file `.env.local` (hoặc sao chép từ `.env.example`) và điền đầy đủ giá trị cho `DATABASE_URL` và `GEMINI_API_KEY`.

3. **Khởi tạo bảng cơ sở dữ liệu (PostgreSQL):**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

4. **Chạy server phát triển (development):**
   ```bash
   npm run dev
   ```
   Mở trình duyệt tại `http://localhost:6600` để xem trang chủ, và truy cập `http://localhost:6600/api/health` để kiểm tra kết nối cơ sở dữ liệu.

---

## Cách lấy `DATABASE_URL` và `GEMINI_API_KEY`

### 1. `DATABASE_URL`
Chuỗi kết nối PostgreSQL có định dạng:
```text
postgresql://<USER>:<PASSWORD>@<HOST>:<PORT>/<DATABASE_NAME>?schema=public
```
- **Nếu chạy PostgreSQL local:** tạo database mới (ví dụ `it_interview`), sau đó điền thông tin tài khoản local của bạn.
- **Nếu dùng cloud (Supabase / Neon):** vào trang quản trị dự án → mục **Connect / Connection String** → sao chép chuỗi kết nối PostgreSQL.

### 2. `GEMINI_API_KEY`
1. Truy cập [Google AI Studio](https://aistudio.google.com/apikey).
2. Đăng nhập bằng tài khoản Google và chọn **Create API key**.
3. Sao chép key và dán vào biến `GEMINI_API_KEY` trong `.env.local` (tuyệt đối không commit key này lên Git).

---

## Danh sách lệnh `npm` hữu ích

| Lệnh | Mô tả |
| :--- | :--- |
| `npm run dev` | Chạy ứng dụng ở chế độ phát triển (`localhost:6600`) |
| `npm run build` | Biên dịch và kiểm tra build production |
| `npm run start` | Khởi chạy bản build production |
| `npm run lint` | Kiểm tra lỗi cú pháp và quy tắc ESLint |
| `npm test` | Chạy unit test (`node --test`) |
| `npx prisma generate` | Sinh lại Prisma Client sau khi sửa `prisma/schema.prisma` |
| `npx prisma migrate dev` | Tạo và áp dụng migration vào PostgreSQL (môi trường dev) |
| `npx prisma migrate deploy` | Áp dụng migration lên PostgreSQL (môi trường production) |

---

## Triển khai Production (Vercel + Supabase)

1. **Đẩy mã nguồn lên GitHub** (đảm bảo `.env.local` không nằm trong repo).
2. **Tạo dự án trên Vercel** và import repository từ GitHub.
3. **Cấu hình Environment Variables trên Vercel:**
   - `DATABASE_URL`: Chuỗi kết nối **Session Pooler** (hoặc Transaction Pooler kèm `?pgbouncer=true&connection_limit=1`) từ Supabase.
   - `ALLOW_DEFAULT_GEMINI_KEY`: Đặt `"false"` nếu muốn bắt buộc người dùng tự nhập Gemini API Key cá nhân (BYOK), hoặc `"true"` nếu cho dùng key mặc định.
   - `GEMINI_API_KEY`: Chỉ cần điền khi `ALLOW_DEFAULT_GEMINI_KEY="true"`.
4. **Áp dụng migration lên Database Production (chạy từ local nếu cần):**
   ```bash
   npx prisma migrate deploy
   ```
5. **Deploy & Kiểm tra:**
   - Sau khi Vercel build xong (tự chạy `prisma generate` qua `postinstall` và `next build`), mở `https://<domain>/api/health` để xác nhận `{"status":"ok","database":"connected"}`.
