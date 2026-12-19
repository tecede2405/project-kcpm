# BÁO CÁO TỔNG KẾT TUẦN (WEEKLY REPORT) — SPRINT 1

- **Thời gian Sprint:** `14/12/2026` → `20/12/2026`
- **Jira Task ID (Weekly Report):** `KCPM-15`
- **Người tổng hợp (Leader):** Phan Quang Thoại
- **Ngày họp Weekly Meeting:** `20/12/2026` (22:00)

---

## 1. Điểm danh tham gia họp
| STT | Họ và Tên | MSSV | Trạng thái |
| :-: | :--- | :--- | :---: |
| 1 | Phan Quang Thoại | `051205011407` | Có mặt |
| 2 | Trần Phạm Đức Dũng | `080206004116` | Có mặt |
| 3 | Lý Tấn Đạt | `056206007504` | Có mặt |
| 4 | Mông Ngọc Quang | `067206000767` | Có mặt |
| 5 | Trần Thị Kiều | `024305000015` | Có mặt |
| 6 | Trương Gia Thinh | `087206007708` | Có mặt |

---

## 2. Tiến độ Sprint trên Jira
- **Số Task cha hoàn thành:** `3 / 3` (`KCPM-1`, `KCPM-2`, `KCPM-8`)
- **Tổng Story Points (SP) hoàn thành:** `5 / 5 SP` (`KCPM-1`: 2 SP, `KCPM-2`: 2 SP, `KCPM-8`: 1 SP)
- **Minh chứng:** Đã nộp đầy đủ ảnh chụp màn hình chạy local và cài đặt Postman trong phần **Comments** của từng Subtask trên Jira.

### Tóm tắt công việc từng thành viên
| Thành viên | Task / Subtask ID | Nội dung đã hoàn thành | Trạng thái |
| :--- | :--- | :--- | :---: |
| **Phan Quang Thoại** | `KCPM-1`, `KCPM-2`, `KCPM-8` | Khởi tạo monorepo GitHub, `.gitignore`, `README.md`, `docs/` (SRS, Use Case, ERD, Sprint Plan, CI/CD); quản lý & kết nối Jira ↔ GitHub; hoàn thành cài Postman | Done |
| **Trần Phạm Đức Dũng** | `KCPM-3` (Clone), Task Postman | Chấp nhận Collaborator, clone repo, cấu hình `.env`, chạy thành công Backend + Frontend ở local; cài đặt & đăng nhập Postman | Done |
| **Lý Tấn Đạt** | `KCPM-4` (Clone), Task Postman | Chấp nhận Collaborator, clone repo, cấu hình `.env`, chạy thành công Backend + Frontend ở local; cài đặt & đăng nhập Postman | Done |
| **Mông Ngọc Quang** | `KCPM-5` (Clone), Task Postman | Chấp nhận Collaborator, clone repo, cấu hình `.env`, chạy thành công Backend + Frontend ở local; cài đặt & đăng nhập Postman | Done |
| **Trần Thị Kiều** | `KCPM-6` (Clone), Task Postman | Chấp nhận Collaborator, clone repo, cấu hình `.env`, chạy thành công Backend + Frontend ở local; cài đặt & đăng nhập Postman | Done |
| **Trương Gia Thinh** | `KCPM-7` (Clone), Task Postman | Chấp nhận Collaborator, clone repo, cấu hình `.env`, chạy thành công Backend + Frontend ở local; cài đặt & đăng nhập Postman | Done |

---

## 3. Hoạt động GitHub & CI/CD
- **Repository:** `https://github.com/tecede2405/project-kcpm` (đã kết nối thành công với Jira `Project-KCPM`).
- **Công việc nổi bật trong tuần:**
  - Khởi tạo cấu trúc monorepo (`backend/`, `frontend/`, `docs/`, `.github/workflows/`).
  - Gắn mã `KCPM-1` vào commit để liên kết trực tiếp GitHub ↔ Jira.
- **Trạng thái GitHub Actions (`ci-cd.yml`):** Đã thiết lập workflow kiểm tra cú pháp Backend & build React Frontend.

---

## 4. Kết quả Kiểm thử & Bug phát sinh
- **Trạng thái:** *Chưa thực thi Test Case trong Sprint 1.*
- **Ghi chú:** Sprint 1 tập trung hoàn tất hạ tầng dự án (monorepo, tài liệu SRS, kết nối Jira–GitHub, chạy môi trường local cho 6/6 thành viên và cài đặt Postman). Hoạt động Import Postman Collection và kiểm thử 4 Main Flows sẽ bắt đầu từ Sprint 2.
- **Bug phát sinh:** Không có (`0` bug).

---

## 5. Vấn đề gặp phải & Kế hoạch Sprint 2
- **Khó khăn gặp phải & cách khắc phục:**
  - *Lỗi submodule rỗng (`nested .git`)* khi mới push `backend/` và `frontend/` → đã xóa `.git` lồng và gỡ khỏi Git index, push lại đầy đủ code.
  - *Cấu hình `.env` local:* Vì `.env` nằm trong `.gitignore`, Leader đã gửi riêng cấu hình `backend/.env` và `frontend/.env` để cả nhóm chạy đồng bộ.
  - *Tạo nhầm Kanban ban đầu trên Jira:* Đã chuyển sang tạo đúng project **Scrum (`Project-KCPM`)** và kết nối **GitHub for Atlassian**.
- **Mục tiêu Sprint 2 (bắt đầu Thứ 7):**
  - Cả nhóm Import `docs/postman/MobileShop.postman_collection.json` vào Postman.
  - **Trần Thị Kiều:** Kiểm thử UI & Postman cho **Flow 2** (Xem, lọc & tìm kiếm sản phẩm), cập nhật `docs/testing/TEST_CASES.csv`.
  - **Trương Gia Thinh:** Kiểm thử UI & Postman cho **Flow 1** (Đăng ký, đăng nhập & phân quyền JWT 403), log Bug lên Jira nếu có.
  - **Lý Tấn Đạt & Mông Ngọc Quang:** Bắt đầu kiểm thử **Flow 3** (Giỏ hàng, Đặt/Hủy đơn hàng).
  - **Phan Quang Thoại & Trần Phạm Đức Dũng:** Hỗ trợ fix bug phát sinh và chuẩn bị kiểm thử **Flow 4** (Admin Dashboard & CRUD sản phẩm) + CI/CD deploy.
