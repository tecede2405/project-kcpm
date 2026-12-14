# KẾ HOẠCH TRIỂN KHAI SCRUM & PHÂN CÔNG CÔNG VIỆC (JIRA)

## 1. Thông tin Nhóm & Vai trò (6 thành viên)
| STT | Họ và Tên | MSSV | Vai trò chuyên môn | Vai trò trên Jira |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Phan Quang Thoại** | `051205011407` | **Nhóm trưởng (Leader)** / Backend & Architecture | **Project Lead / Reporter chính / Reviewer** |
| 2 | **Trần Phạm Đức Dũng** | `080206004116` | Backend Developer & DevOps (CI/CD, Cache, API) | **Assignee / Developer** |
| 3 | **Lý Tấn Đạt** | `056206007504` | Frontend Developer (Client UI: Home, Search, Cart, Order) | **Assignee / Developer** |
| 4 | **Mông Ngọc Quang** | `067206000767` | Frontend Developer (Admin UI: Dashboard, Products, Orders) | **Assignee / Developer** |
| 5 | **Trần Thị Kiều** | `024305000015` | QA / Tester (Flow 1 & Flow 2, Postman API Testing) | **Reporter (Bug) / Assignee (QA)** |
| 6 | **Trương Gia Thinh** | `087206007708` | QA / Tester (Flow 3 & Flow 4, Test Case & Weekly Report) | **Reporter (Bug) / Assignee (QA)** |

> **Quy tắc Jira (Scrum):**
> - **Ai viết Task:** Nhóm trưởng (**Phan Quang Thoại**) tạo Epic/Story/Task đầu mỗi Sprint và gán `Reporter = Phan Quang Thoại`. Khi QA phát hiện lỗi trong quá trình test, QA (**Trần Thị Kiều / Trương Gia Thinh**) tạo Bug ticket với `Reporter = người phát hiện` và gán `Assignee` cho Dev phụ trách module đó.
> - **Nội dung chi tiết mỗi Task Jira:** Mô tả rõ mục tiêu, đường dẫn file/API liên quan, Acceptance Criteria (tiêu chí hoàn thành) và link Test Case tương ứng.

---

## 2. Nhịp độ Sprint hàng tuần (Weekly Scrum Cadence)
- **Mô hình Jira:** `Software Development > Scrum`
- **Bắt đầu Sprint (Sprint Planning):** **Thứ 7 hàng tuần** (khởi tạo Sprint mới, ước lượng Story Point, phân công `Assignee`).
- **Daily Meeting (Standup):** **15 phút mỗi ngày** (21:00 online) — 3 câu hỏi: *Hôm qua làm gì? Hôm nay làm gì? Có vướng mắc gì không?*
- **Tổng kết Sprint & Report (Weekly Meeting — Cực kỳ quan trọng):** **Tối Thứ 6 tuần sau** (20:00) — Demo sản phẩm chạy thực tế, đối chiếu kết quả Test Case trên Postman/UI, xuất báo cáo tiến độ & burndown chart, chốt Sprint.

---

## 3. Lộ trình phân công chi tiết theo Sprint

### Sprint 1 (Tuần 1: Thứ 7 → Tối Thứ 6) — Khởi tạo Repo, Tài liệu SRS & Flow 1 + Flow 2
| Task ID | Loại | Nội dung công việc | Reporter | Assignee | Story Point |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `KCPM-1` | Task | Khởi tạo monorepo GitHub, `.gitignore`, `README.md`, cấu trúc `docs/` | Phan Quang Thoại | Phan Quang Thoại | 2 |
| `KCPM-2` | Task | Hoàn thiện tài liệu đặc tả `docs/SRS.md` & danh sách RESTful API | Phan Quang Thoại | Phan Quang Thoại | 3 |
| `KCPM-3` | Story | Kiểm tra & tối ưu Backend API Flow 1 (Auth) & Flow 2 (Product Cache + Index) | Phan Quang Thoại | Trần Phạm Đức Dũng | 5 |
| `KCPM-4` | Story | Kiểm tra & tối ưu Frontend Header, Sidebar, Home, Search (fix spam API) | Phan Quang Thoại | Lý Tấn Đạt | 5 |
| `KCPM-5` | Task | Thiết kế Test Case & Postman Collection cho Flow 1 & Flow 2 | Phan Quang Thoại | Trần Thị Kiều | 3 |
| `KCPM-6` | Task | Thực thi test Flow 1 & Flow 2, ghi nhận kết quả vào `TEST_CASES.csv` & tổng hợp báo cáo tuần 1 | Phan Quang Thoại | Trương Gia Thinh | 3 |

### Sprint 2 (Tuần 2: Thứ 7 → Tối Thứ 6) — Flow 3 + Flow 4, Test Execution & CI/CD
| Task ID | Loại | Nội dung công việc | Reporter | Assignee | Story Point |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `KCPM-7` | Story | Kiểm thử & tối ưu Backend Flow 3 (Cart/Order) & Flow 4 (Dashboard Cache, `$lookup`) | Phan Quang Thoại | Trần Phạm Đức Dũng | 5 |
| `KCPM-8` | Story | Hoàn thiện UI/UX Cart, Order History & Login/Register | Phan Quang Thoại | Lý Tấn Đạt | 5 |
| `KCPM-9` | Story | Hoàn thiện UI/UX Admin Dashboard (Charts), Quản lý sản phẩm (`/page`), Quản lý đơn hàng | Phan Quang Thoại | Mông Ngọc Quang | 5 |
| `KCPM-10` | Task | Thiết kế & chạy Postman Collection đầy đủ 4 Main Flows (`MobileShop.postman_collection.json`) | Phan Quang Thoại | Trần Thị Kiều | 3 |
| `KCPM-11` | Task | Thực thi toàn bộ Test Case UI + API, tổng hợp `TEST_REPORT.md` & Weekly Report | Phan Quang Thoại | Trương Gia Thinh | 5 |
| `KCPM-12` | Task | Thiết lập GitHub Actions CI/CD (`.github/workflows/ci-cd.yml`) & Automation Deploy (Render + Vercel) | Phan Quang Thoại | Trần Phạm Đức Dũng | 3 |

---

## 4. Quy tắc Commit & Pull Request gắn với Jira
Mọi commit đẩy lên repository **bắt buộc** bắt đầu bằng `<Task-ID>` của Jira để Jira tự động liên kết commit với ticket:

```bash
# Ví dụ đúng chuẩn:
git commit -m "KCPM-3 add in-memory cache and mongodb indexes for products"
git commit -m "KCPM-4 fix infinite cart api loop in CartContext and Header"
git commit -m "KCPM-10 add postman collection covering 4 main flows"
```
- **Branching:** Làm việc trên nhánh riêng theo task (`feat/KCPM-3-product-cache`, `fix/KCPM-4-cart-loop`), tạo Pull Request về `main` để Leader review và CI/CD tự động kiểm tra trước khi merge.
