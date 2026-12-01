# Deploy Checklist — Vercel + Supabase PostgreSQL

## 1. Chuẩn bị trước khi đẩy lên GitHub
- Chạy `npm test`, `npm run lint` và `npm run build` đều phải pass (`exit code 0`).
- Kiểm tra `git status` để chắc chắn không commit `.env.local` hay bất kỳ API key/secret nào.
- Đảm bảo `package.json` có `"postinstall": "prisma generate"`.

## 2. Biến môi trường trên Vercel (Project Settings → Environment Variables)
- `DATABASE_URL`: Chuỗi **Session Pooler** hoặc **Transaction Pooler** (`?pgbouncer=true&connection_limit=1`) của Supabase.
- `ALLOW_DEFAULT_GEMINI_KEY`:
  - Đặt `"false"` khi public để bắt buộc mỗi người dùng nhập Gemini API Key cá nhân (BYOK).
  - Đặt `"true"` nếu muốn cho phép dùng `GEMINI_API_KEY` mặc định của bạn.
- `GEMINI_API_KEY`: Chỉ cần điền nếu `ALLOW_DEFAULT_GEMINI_KEY="true"`.

## 3. Đồng bộ Database Production
- Chạy từ máy local (với `DATABASE_URL` trỏ tới DB Production):
  ```bash
  npx prisma migrate deploy
  ```
- Không dùng `prisma migrate dev` trên Production.

## 4. Kiểm tra sau khi Deploy
1. Truy cập `https://<ten-mien-vercel>/api/health` → phải trả HTTP `200` `{"status":"ok","database":"connected"}`.
2. Truy cập `https://<ten-mien-vercel>/interview` → kiểm tra trạng thái API Key (`Cần nhập API Key` nếu tắt default), thử tạo 1 buổi phỏng vấn, chấm điểm và kiểm tra `/history`.
