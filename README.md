# Sơ Đồ Tư Duy Lịch Sử: Hoạt Động Của Nguyễn Ái Quốc Và Sự Thành Lập Đảng Cộng Sản Việt Nam

Website học tập lịch sử tương tác dạng sơ đồ tư duy (1911–1930) với hệ thống xác thực phân quyền phía máy chủ, chuyển cảnh động, quản trị nội dung trực tiếp và lưu trữ dữ liệu vĩnh viễn trong cơ sở dữ liệu.

---

## Cấu trúc thư mục

```text
.
├── server.ts                  # Express + Vite server entry point & Vercel handler
├── server/
│   ├── auth.ts                # Xác thực HMAC-SHA256, scrypt hashing, middleware requireAdmin
│   ├── db.ts                  # Database adapter hỗ trợ SQLite (local) & PostgreSQL (production)
│   ├── repository.ts          # Truy vấn dữ liệu sơ đồ tư duy & người dùng
│   ├── routes.ts              # Public & Admin REST API (/api/*)
│   └── seed.ts                # Dữ liệu lịch sử chuẩn THCS (4 nhánh lớn + 20 nhánh nhỏ)
├── src/
│   ├── App.tsx                # Điều phối luồng Đăng nhập → Welcome → Loading → MindMap → Admin
│   ├── index.css              # Tailwind CSS v4 & keyframes animation
│   ├── types/mindmap.ts       # Định nghĩa kiểu dữ liệu dùng chung
│   ├── lib/
│   │   ├── api.ts             # API client (lưu token trong bộ nhớ JS, không dùng localStorage)
│   │   └── animations.ts      # 11 bộ hiệu ứng Motion (Fade, Slide, Zoom, Cinematic, Typewriter...)
│   └── components/
│       ├── LoginScreen.tsx
│       ├── WelcomeAndLoading.tsx
│       ├── MindMapStage.tsx
│       ├── BranchDetailView.tsx
│       ├── SovereigntySection.tsx
│       ├── AdminDashboard.tsx
│       ├── CustomCursor.tsx
│       ├── HistoricalIcons.tsx
│       └── SafeImage.tsx
├── vercel.json                # Cấu hình rewrite API và SPA cho Vercel
├── .env.example               # Mẫu biến môi trường
└── package.json
```

---

## 1. Cài đặt Node.js
- Cài đặt **Node.js >= 20** (khuyến nghị Node.js v22 LTS) tại [nodejs.org](https://nodejs.org/).

## 2. Cài đặt dependencies
```bash
npm install
```

## 3. Tạo Database
Ứng dụng hỗ trợ hai chế độ cơ sở dữ liệu thực tế:
- **Chạy local / VPS (mặc định):** Tự động khởi tạo SQLite tại `data/lichsu.db` — không cần cài đặt thêm phần mềm.
- **Production / Vercel (khuyên dùng):** Tạo một database PostgreSQL miễn phí trên [Neon](https://neon.tech/), [Supabase](https://supabase.com/) hoặc Vercel Postgres để lưu dữ liệu vĩnh viễn qua nhiều lần deploy.

## 4. Tạo file `.env`
Sao chép `.env.example` thành `.env`:
```bash
cp .env.example .env
```

## 5. Điền các biến môi trường
Mở file `.env` và cấu hình:
```env
ADMIN_NOTE=123
# Tùy chọn khi dùng PostgreSQL (Neon / Supabase / Vercel Postgres):
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
```
> **Lưu ý bảo mật:** Tuyệt đối không đặt biến `ADMIN_NOTE` hoặc `DATABASE_URL` với tiền tố `VITE_`. Toàn bộ việc xác thực được xử lý trên server.

## 6. Khởi tạo bảng & Seed dữ liệu lịch sử ban đầu
Khi khởi chạy server lần đầu (`npm run dev` hoặc `npm start`), hệ thống tự động:
- Tạo các bảng `site_settings`, `mindmap_nodes`, `images`, `backgrounds`, `animations`, `users`, `uploaded_assets`.
- Nạp sẵn bộ dữ liệu lịch sử Việt Nam chuẩn chương trình THCS (4 nhánh lớn, 20 nhánh nhỏ, hình ảnh và cấu hình mặc định) nếu database đang trống.

## 7. Chạy Development Server
```bash
npm run dev
```
Mở trình duyệt tại `http://localhost:3000`.

## 8. Build Production
```bash
npm run build
npm start
```

## 9. Deploy lên Vercel
1. Đẩy mã nguồn lên GitHub / GitLab.
2. Vào [vercel.com](https://vercel.com/) → **Add New Project** → chọn repository.
3. Trong phần **Environment Variables** của Vercel, thêm:
   - `ADMIN_NOTE`: mã Note đăng nhập quyền quản trị (ví dụ `123`).
   - `DATABASE_URL`: chuỗi kết nối PostgreSQL từ Neon/Supabase/Vercel Postgres.
   - `SESSION_SECRET`: chuỗi ngẫu nhiên tối thiểu 32 ký tự để ký token phiên làm việc.
4. Nhấn **Deploy**. File `vercel.json` đã cấu hình sẵn định tuyến `/api/*` tới `server.ts` và các route còn lại tới `dist/index.html`.

## 10. Cấu hình Database trên Production để không mất dữ liệu
- Trên môi trường serverless như Vercel, hệ thống tệp cục bộ là tạm thời (ephemeral), vì vậy **bắt buộc cấu hình `DATABASE_URL` trỏ tới PostgreSQL bên ngoài (Neon / Supabase / Vercel Postgres)** khi deploy lên Vercel.
- Khi đã cấu hình `DATABASE_URL`, mọi chỉnh sửa của Admin (thêm/sửa/xóa nhánh, tải ảnh, đổi background, đổi animation) được ghi trực tiếp vào PostgreSQL, đảm bảo **không bị mất khi refresh, đóng trình duyệt, restart server hoặc redeploy**.

## 11. Cách đăng nhập Người dùng & Admin
- **Người dùng bình thường:** Nhập tên bất kỳ (ví dụ `Nguyễn Văn A`), **để trống** ô `Note` → nhấn **Bắt đầu khám phá**.
- **Admin:** Nhập tên bất kỳ, nhập đúng giá trị `ADMIN_NOTE` đã cấu hình trên server (ví dụ `123`) vào ô `Note`.
- Nếu chưa cấu hình `ADMIN_NOTE` trong `.env` khi mới chạy thử lần đầu, bạn có thể nhấn **"Thiết lập mã Note quản trị lần đầu"** ngay trên màn hình đăng nhập để tạo mã quản trị (được băm bằng `scrypt` và lưu trong database).

## 12. Cách quản lý nội dung
Sau khi đăng nhập bằng quyền Admin, nhấn nút **QUẢN LÝ** ở góc trên bên phải để mở Admin Dashboard:
- **Sơ đồ tư duy:** Bấm `+ Thêm nhánh lớn`, biểu tượng `+` để thêm nhánh nhỏ, mũi tên lên/xuống để đổi thứ tự, hoặc chọn bất kỳ nhánh nào để sửa và xem **LIVE PREVIEW** trước khi bấm **LƯU THAY ĐỔI**.
- **Nội dung:** Chỉnh sửa tiêu đề chính, chủ đề trung tâm và nội dung mục Chủ quyền Biển đảo.

## 13. Cách thay ảnh / Background / Animation
- **Hình ảnh:** Vào mục **Hình ảnh**, nhập URL hợp lệ hoặc chọn **Tải ảnh từ máy** (lưu trực tiếp vào database dưới dạng binary asset).
- **Background:** Vào mục **Background** để đổi ảnh nền và độ tối lớp phủ cho trang chính, màn hình Loading, từng nhánh hoặc trang Admin.
- **Animation:** Vào mục **Animation**, chọn hiệu ứng từ dropdown (`Cinematic`, `Fade`, `Slide`, `Zoom`, `Blur`, `Scale`, `Rotate`, `Flip`, `Typewriter`, `Particles`, `Glitch`), bấm **XEM TRƯỚC** để kiểm tra và bấm **LƯU**.
