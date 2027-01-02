# KẾ HOẠCH TRIỂN KHAI SCRUM & PHÂN CÔNG CÔNG VIỆC (JIRA)

## 1. Thông tin Nhóm & Vai trò (6 thành viên — Chia theo độ khó Flow)
| STT | Họ và Tên | MSSV | Flow phụ trách (theo độ khó) | Vai trò trên Jira |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Phan Quang Thoại** | `051205011407` | **Nhóm trưởng (Leader)** · **Flow 4 (Phần 1):** Quản lý Sản phẩm Admin (CRUD) | **Project Lead / Reporter chính / Assignee** |
| 2 | **Trần Phạm Đức Dũng** | `080206004116` | **Flow 4 (Phần 2):** Duyệt Đơn hàng, Dashboard, Chi tiết SP & CI/CD | **Assignee / Developer** |
| 3 | **Lý Tấn Đạt** | `056206007504` | **Flow 3 (Phần 1):** Giỏ hàng (Cart) | **Assignee / Developer & QA** |
| 4 | **Mông Ngọc Quang** | `067206000767` | **Flow 3 (Phần 2):** Đặt hàng & Hủy đơn (Order) | **Assignee / Developer & QA** |
| 5 | **Trần Thị Kiều** | `024305000015` | **Flow 2** (Dễ nhất: Xem, Lọc & Tìm kiếm Sản phẩm) | **Reporter (Bug) / Assignee (QA)** |
| 6 | **Trương Gia Thinh** | `087206007708` | **Flow 1** (Dễ–TB: Đăng ký, Đăng nhập & Phân quyền) | **Reporter (Bug) / Assignee (QA)** |

> **Quy tắc Jira (Scrum):**
> - **Ai viết Task:** Nhóm trưởng (**Phan Quang Thoại**) tạo Epic/Story/Task đầu mỗi Sprint và gán `Reporter = Phan Quang Thoại`. Khi phát hiện lỗi trong quá trình test, thành viên tạo Bug ticket với `Reporter = người phát hiện` và gán `Assignee` cho người phụ trách Flow tương ứng.
> - **Nội dung chi tiết mỗi Task Jira:** Mô tả rõ mục tiêu, đường dẫn file/API liên quan, Acceptance Criteria (tiêu chí hoàn thành) và link Test Case tương ứng.

---

## 2. Nhịp độ Sprint hàng tuần (Weekly Scrum Cadence)
- **Mô hình Jira:** `Software Development > Scrum`
- **Bắt đầu Sprint (Sprint Planning):** **Thứ 7 hàng tuần** (khởi tạo Sprint mới, ước lượng Story Point, phân công `Assignee`).
- **Daily Meeting (Standup):** **15 phút mỗi ngày** (22:00 online) — 3 câu hỏi: *Hôm qua làm gì? Hôm nay làm gì? Có vướng mắc gì không?*
- **Tổng kết Sprint & Report (Weekly Meeting — Cực kỳ quan trọng):** **Tối Thứ 6 tuần sau** (20:00) — Demo sản phẩm chạy thực tế, đối chiếu kết quả Test Case trên Postman/UI, xuất báo cáo tiến độ & burndown chart, chốt Sprint.

---

## 3. Lộ trình phân công chi tiết theo Sprint

### Sprint 1 (Tuần 1: Thứ 7 → Tối Thứ 6) — Khởi tạo Repo, SRS & Flow 1 + Flow 2
| Task ID | Loại | Nội dung công việc | Reporter | Assignee | Story Point |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `KCPM-1` | Task | Khởi tạo monorepo GitHub, `.gitignore`, `README.md`, cấu trúc `docs/` | Phan Quang Thoại | Phan Quang Thoại | 2 |
| `KCPM-2` | Task | Hoàn thiện tài liệu đặc tả `docs/srs/SRS.md` (Use Case, Sequence, ERD, API) | Phan Quang Thoại | Phan Quang Thoại | 3 |
| `KCPM-3` | Story | Kiểm thử & tối ưu **Flow 2** (API sản phẩm, Cache, Sidebar, Search) | Phan Quang Thoại | Trần Thị Kiều | 3 |
| `KCPM-4` | Story | Kiểm thử & tối ưu **Flow 1** (Đăng ký, Đăng nhập, JWT, chặn quyền 403) | Phan Quang Thoại | Trương Gia Thinh | 3 |
| `KCPM-5` | Story | Chuẩn bị API & UI cho **Flow 3** (Giỏ hàng, Đặt/Hủy đơn) | Phan Quang Thoại | Lý Tấn Đạt & Mông Ngọc Quang | 5 |
| `KCPM-6` | Task | Thiết lập CI/CD (`.github/workflows/ci-cd.yml`) & hỗ trợ kỹ thuật Sprint 1 | Phan Quang Thoại | Trần Phạm Đức Dũng | 3 |

### Sprint 2 (Tuần 2: Thứ 7 → Tối Thứ 6) — Flow 3 + Flow 4, Postman & Weekly Report
| Task ID | Loại | Nội dung công việc | Reporter | Assignee | Story Point |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `KCPM-7` | Story | Hoàn thiện & kiểm thử **Flow 3** (Cart stepper, Checkout COD/Store, Order History) | Phan Quang Thoại | Lý Tấn Đạt & Mông Ngọc Quang | 5 |
| `KCPM-8` | Story | Hoàn thiện & kiểm thử **Flow 4** (Admin CRUD sản phẩm, phân trang `/page`, duyệt đơn, Dashboard) | Phan Quang Thoại | Phan Quang Thoại & Trần Phạm Đức Dũng | 5 |
| `KCPM-9` | Task | Chạy Postman Collection Flow 2 & cập nhật kết quả vào `docs/testing/TEST_CASES.csv` | Phan Quang Thoại | Trần Thị Kiều | 3 |
| `KCPM-10` | Task | Chạy Postman Collection Flow 1 & cập nhật kết quả vào `docs/testing/TEST_CASES.csv` | Phan Quang Thoại | Trương Gia Thinh | 3 |
| `KCPM-11` | Task | Tổng hợp `docs/testing/TEST_REPORT.md` & báo cáo Weekly Meeting tối Thứ 6 | Phan Quang Thoại | Cả nhóm (Lead tổng hợp) | 3 |

---

## 4. Quy tắc Commit & Pull Request gắn với Jira
Mọi commit đẩy lên repository **bắt buộc** bắt đầu bằng `<Task-ID>` của Jira để Jira tự động liên kết commit với ticket:

```bash
# Ví dụ đúng chuẩn:
git commit -m "KCPM-3 test product discovery and cache flow"
git commit -m "KCPM-4 test register login and jwt authorization"
git commit -m "KCPM-8 implement admin dashboard and product pagination"
```
- **Branching:** Làm việc trên nhánh riêng theo task (`feat/KCPM-3-product-flow`, `feat/KCPM-4-auth-flow`), tạo Pull Request về `main` để Leader review và CI/CD tự động kiểm tra trước khi merge.
