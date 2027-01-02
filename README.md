# UTH Mobile Shop — Dự án Kiểm Chứng Phần Mềm

Hệ thống thương mại điện tử bán thiết bị di động (**Backend RESTful API MVC + Frontend ReactJS**), được tổ chức theo mô hình Monorepo phục vụ môn học **Kiểm Chứng Phần Mềm** (Scrum trên Jira, Kiểm thử Postman & UI, CI/CD tự động với GitHub Actions).

---

## 1. Thành viên Nhóm & Phân công Vai trò

| STT | Họ và Tên | MSSV | Flow phụ trách | Vai trò Jira |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Phan Quang Thoại** | `051205011407` | **Nhóm trưởng (Leader)** · **Flow 4 (Phần 1):** Quản lý Sản phẩm Admin (CRUD) | Project Lead / Reporter chính / Assignee |
| 2 | **Trần Phạm Đức Dũng** | `080206004116` | **Flow 4 (Phần 2):** Duyệt Đơn hàng, Dashboard, Chi tiết SP & CI/CD | Assignee / Developer |
| 3 | **Lý Tấn Đạt** | `056206007504` | **Flow 3 (Phần 1):** Giỏ hàng (Cart) | Assignee / Developer & QA |
| 4 | **Mông Ngọc Quang** | `067206000767` | **Flow 3 (Phần 2):** Đặt hàng & Hủy đơn (Order) | Assignee / Developer & QA |
| 5 | **Trần Thị Kiều** | `024305000015` | **Flow 2** (Xem, Lọc & Tìm kiếm Sản phẩm) | Reporter (Bug) / Assignee (QA) |
| 6 | **Trương Gia Thinh** | `087206007708` | **Flow 1** (Đăng ký, Đăng nhập & Phân quyền) | Reporter (Bug) / Assignee (QA) |

---

## 2. Cấu trúc Thư mục Dự án

```text
project-kcpm/
├── .github/
│   └── workflows/
│       └── ci-cd.yml                      # CI/CD kiểm tra BE, build FE, auto-deploy Render & Vercel
├── docs/
│   ├── srs/
│   │   ├── SRS.md                             # Tài liệu Đặc tả Yêu cầu Phần mềm (SRS)
│   │   └── images/                            # 9 sơ đồ Use Case, Architecture, Sequence, Activity, State, ERD
│   ├── planning/
│   │   └── SPRINT_PLAN.md                     # Kế hoạch Scrum, lịch họp & phân công Jira
│   ├── testing/
│   │   ├── TEST_CASES.csv                     # Bộ 40 Test Cases (mở trực tiếp bằng Excel)
│   │   └── TEST_REPORT.md                     # Phương pháp thiết kế, thực thi & kết quả kiểm thử
│   ├── postman/
│   │   ├── MobileShop.postman_collection.json # Postman Collection cho 4 Main Flows
│   │   ├── data_flow1_login.csv               # Dữ liệu test tự động Flow 1 (Login)
│   │   └── data_flow2_search.csv              # Dữ liệu test tự động Flow 2 (Search)
│   └── reports/
│       └── WEEKLY_REPORT_SPRINT_*.md          # Báo cáo tổng kết hàng tuần (Sprint 1, 2, 3...)
├── backend/                               # Node.js + Express 5 + MongoDB (MVC)
├── frontend/                              # React 19 + Ant Design + Bootstrap + Chart.js
├── .gitignore                             # Bỏ qua node_modules, .env, build ở cả 2 thư mục
└── README.md
```

---

## 3. 4 Main Flows của Hệ thống

1. **Flow 1 — Authentication & Phân quyền (`Auth Flow`):** Đăng ký (`bcryptjs` hash), đăng nhập cấp JWT token (`1d`), bảo vệ route theo vai trò `user` / `admin` (`verifyToken`, `verifyAdmin`).
2. **Flow 2 — Khám phá, Lọc & Tìm kiếm Sản phẩm (`Product Discovery Flow`):** Hiển thị sản phẩm theo danh mục (`smartphone`, `laptop`, `tablet`), lọc theo hãng/loại, sản phẩm giảm giá, tìm kiếm theo tên — tối ưu bằng **In-memory Cache (`node-cache`) + MongoDB Index + `.lean()` + Gzip**.
3. **Flow 3 — Giỏ hàng & Đặt / Hủy Đơn hàng (`Cart & Order Flow`):** Thêm/sửa/xóa sản phẩm trong giỏ, thanh toán (`cod` / `store`), làm trống giỏ tự động sau khi đặt, xem lịch sử và hủy đơn `pending`.
4. **Flow 4 — Quản trị & Thống kê Admin (`Admin & Analytics Flow`):** CRUD sản phẩm có phân trang (`/page/:page`), tự động xóa cache sản phẩm khi cập nhật, duyệt đơn hàng `pending → confirmed`, và Dashboard thống kê doanh thu/trạng thái/top 5 bán chạy.

---

## 4. Quy trình Làm việc Scrum trên Jira & Quy tắc Git

- **Công cụ quản lý:** Jira (`Software Development > Scrum`).
- **Lịch Sprint hàng tuần:**
  - **Bắt đầu Sprint (Sprint Planning):** **Thứ 7 hàng tuần** — Nhóm trưởng tạo Sprint, phân công Task (`Reporter` → `Assignee`) và chốt Story Point.
  - **Daily Meeting:** **22:00 mỗi ngày** (15 phút) — cập nhật tiến độ & blocker.
  - **Tổng kết & Weekly Report (Quan trọng):** **Tối Thứ 6 tuần sau (20:00)** — Demo sản phẩm, chạy kiểm thử Postman/UI, xuất báo cáo tổng kết Sprint.
- **Quy tắc Commit gắn với Jira Task ID:**
  ```bash
  git commit -m "<Task-ID> <mô tả ngắn gọn>"
  # Ví dụ:
  git commit -m "KCPM-3 optimize product cache and mongodb index"
  ```
- Xem chi tiết phân công từng Sprint tại [docs/planning/SPRINT_PLAN.md](./docs/planning/SPRINT_PLAN.md).

---

## 5. Hướng dẫn Cài đặt & Chạy Local

### 5.1. Yêu cầu môi trường
- **Node.js** `>= 18` (khuyên dùng Node 20 LTS)
- **MongoDB** (Atlas hoặc Local)
- **Postman** (để chạy kiểm thử API)

### 5.2. Chạy Backend (`backend/`)
```bash
cd backend
npm install
# Tạo file .env dựa trên .env.example (MONGO_URL, JWT_SECRET, PORT=5000)
npm run dev
```
Server chạy tại: `http://localhost:5000`

### 5.3. Chạy Frontend (`frontend/`)
```bash
cd frontend
npm install
# Tạo file .env với REACT_APP_API_URL=http://localhost:5000/api
npm start
```
Ứng dụng mở tại: `http://localhost:3000`

---

## 6. Danh sách RESTful API

| Nhóm | Method | Endpoint | Auth | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| Health | `GET` | `/` | Public | Kiểm tra API đang chạy |
| Auth | `POST` | `/api/auth/register` | Public | Đăng ký tài khoản mới |
| Auth | `POST` | `/api/auth/login` | Public | Đăng nhập, trả về JWT token |
| Products | `GET` | `/api/products` | Public | Lấy sản phẩm `active` hoặc lọc `?category=&brand=` |
| Products | `GET` | `/api/products/search?name=` | Public | Tìm kiếm sản phẩm theo tên |
| Products | `GET` | `/api/products/category/:category` | Public | Lấy tối đa 20 sản phẩm theo danh mục |
| Products | `GET` | `/api/products/discount/:percentage` | Public | Lấy tối đa 10 sản phẩm giảm giá trên X% |
| Products | `GET` | `/api/products/:id` | Public | Lấy chi tiết 1 sản phẩm đang `active` |
| Cart | `GET` | `/api/users/cart` | Bearer Token | Lấy giỏ hàng hiện tại |
| Cart | `POST` | `/api/users/cart` | Bearer Token | Thêm sản phẩm vào giỏ |
| Cart | `PATCH` | `/api/users/cart/:productId` | Bearer Token | Cập nhật số lượng sản phẩm trong giỏ |
| Cart | `DELETE` | `/api/users/cart/clear` | Bearer Token | Xóa toàn bộ giỏ hàng |
| Cart | `DELETE` | `/api/users/cart/:productId` | Bearer Token | Xóa 1 sản phẩm khỏi giỏ |
| Orders | `POST` | `/api/orders` | Bearer Token | Tạo đơn hàng mới & làm trống giỏ |
| Orders | `GET` | `/api/orders` | Bearer Token | Lấy lịch sử đơn hàng của user |
| Orders | `PATCH` | `/api/orders/:id/cancel` | Bearer Token | Hủy đơn hàng đang `pending` |
| Admin | `GET` | `/api/admin/products` | Admin Token | Danh sách sản phẩm phân trang + tìm kiếm |
| Admin | `GET` | `/api/admin/products/:id` | Admin Token | Chi tiết sản phẩm |
| Admin | `POST` | `/api/admin/products` | Admin Token | Tạo sản phẩm mới |
| Admin | `PUT` | `/api/admin/products/:id` | Admin Token | Cập nhật sản phẩm |
| Admin | `PATCH` | `/api/admin/products/:id/status` | Admin Token | Đổi trạng thái sản phẩm |
| Admin | `DELETE` | `/api/admin/products/:id` | Admin Token | Xóa mềm sản phẩm |
| Admin | `GET` | `/api/admin/orders` | Admin Token | Lấy toàn bộ đơn hàng |
| Admin | `PATCH` | `/api/admin/orders/:id/confirm` | Admin Token | Duyệt đơn hàng `pending → confirmed` |
| Admin | `GET` | `/api/admin/dashboard` | Admin Token | Thống kê doanh thu, đơn hàng, top sản phẩm |

---

## 7. Kiểm thử Postman & CI/CD

- **Postman:** Import file `docs/postman/MobileShop.postman_collection.json` vào Postman và bấm **Run Collection** để kiểm thử tự động cả 4 Main Flows. Xem thêm chi tiết thiết kế & kết quả test tại [docs/testing/TEST_REPORT.md](./docs/testing/TEST_REPORT.md) và [docs/testing/TEST_CASES.csv](./docs/testing/TEST_CASES.csv).
- **CI/CD (GitHub Actions):** File [.github/workflows/ci-cd.yml](./.github/workflows/ci-cd.yml) tự động kiểm tra cú pháp Backend, chạy Unit Test (`npm test`), build production Frontend khi push/PR, và tự động deploy lên **Render** (Backend) + **Vercel** (Frontend) khi merge vào `main` (khi đã cấu hình Secrets trên GitHub: `RENDER_DEPLOY_HOOK_URL`, `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`).
