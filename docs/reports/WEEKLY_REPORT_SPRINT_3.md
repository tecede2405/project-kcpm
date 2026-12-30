# BÁO CÁO TỔNG KẾT TUẦN (WEEKLY REPORT) — SPRINT 3

- **Thời gian Sprint:** `27/12/2026` → `01/01/2027`
- **Jira Task ID (Weekly Report):** `KCPM-48`
- **Người tổng hợp (Leader):** Phan Quang Thoại
- **Ngày họp Weekly Meeting:** `01/01/2027` (20:00)

---

## 1. Điểm danh tham gia họp
| STT | Họ và Tên | MSSV | Trạng thái |
| :-: | :--- | :--- | :---: |
| 1 | Phan Quang Thoại | `051205011407` | Có mặt |
| 2 | Trần Phạm Đức Dũng | `080206004116` | Có mặt |
| 3 | Lý Tấn Đạt | `056206007504` | Có mặt |
| 4 | Mông Ngọc Quang | `067206000767` | Có mặt |
| 5 | Trần Thị Kiều | `024305000015` | Có mặt |
| 6 | Trương Gia Thịnh | `087206007708` | Có mặt |

---

## 2. Tiến độ Sprint trên Jira
- **Số Task cha hoàn thành:** `7 / 7` (`KCPM-42`, `KCPM-43`, `KCPM-44`, `KCPM-45`, `KCPM-46`, `KCPM-47`, `KCPM-48`)
- **Tổng Story Points (SP) hoàn thành:** `17 / 17 SP`
- **Minh chứng:** Toàn bộ thành viên đã tạo branch riêng, gửi Pull Request vào `main` và đính kèm ảnh chụp kết quả (Postman, UI, DevTools Network, GitHub Actions) trong phần **Comments** của từng Task trên Jira.

### Tóm tắt công việc từng thành viên
| Thành viên | Task ID | Nội dung đã hoàn thành | Trạng thái |
| :--- | :--- | :--- | :---: |
| **Phan Quang Thoại** | `KCPM-47`, `KCPM-48` | Review & merge 5 PR (`#2`–`#6`) vào `main`; tích hợp `npm test` vào GitHub Actions CI/CD; tổng hợp Weekly Report Sprint 3 | Done |
| **Trần Phạm Đức Dũng** | `KCPM-42` | Bổ sung API `GET /api/products/:id` (`products.route.js`), viết 9 Unit Test (`backend/tests/unit.test.js`) đạt `PASS 9/9` (PR `#4`) | Done |
| **Trần Thị Kiều** | `KCPM-43` | Thiết kế & chạy Test Case Flow 2 (`TC_PROD_06`–`TC_PROD_09`, phát hiện 2 bug `TC_PROD_07`, `TC_PROD_08`) + tạo `data_flow2_search.csv` (PR `#3`) | Done |
| **Trương Gia Thịnh** | `KCPM-44` | Thiết kế & chạy Test Case Flow 1 (`TC_AUTH_07`–`TC_AUTH_09`) + tạo `data_flow1_login.csv` cho Postman Runner (PR `#5`) | Done |
| **Lý Tấn Đạt** | `KCPM-45` | Kiểm chứng lại toàn bộ 5 lỗi `/cart` từ Sprint 2 (`TC_CART_05`–`TC_CART_09`), xác nhận cả 5 đều PASS (PR `#2`) | Done |
| **Mông Ngọc Quang** | `KCPM-46` | Thiết kế & chạy Test Case đặt hàng nhận tại cửa hàng & hủy đơn (`TC_ORD_04`–`TC_ORD_07`), 4/4 PASS (PR `#6`) | Done |

---

## 3. Hoạt động GitHub & CI/CD
- **Repository:** `https://github.com/tecede2405/project-kcpm`
- **Pull Requests đã merge vào `main`:**
  - `PR #2` (`feat/KCPM-45-retest-cart`): Kiểm chứng lại 5 lỗi `/cart` và cập nhật `TEST_CASES.csv`.
  - `PR #3` (`feat/KCPM-43-testcase-flow2`): Bổ sung Test Case Flow 2 và `docs/postman/data_flow2_search.csv`.
  - `PR #4` (`feat/KCPM-42-product-detail-and-unit-test`): Thêm route `GET /api/products/:id` và 9 Unit Test Backend.
  - `PR #5` (`feat/KCPM-44-testcase-flow1`): Bổ sung Test Case Flow 1 và `docs/postman/data_flow1_login.csv`.
  - `PR #6` (`feat/KCPM-46-testcase-order`): Bổ sung Test Case đặt/hủy đơn Flow 3.
- **Cập nhật CI/CD (`KCPM-47`):** Cập nhật `.github/workflows/ci-cd.yml` để kiểm tra cú pháp `tests/*.js` và chạy tự động `npm test` trong job `Backend Check & Lint`.
- **Trạng thái GitHub Actions (`ci-cd.yml` — Run `#21`, commit `ad2aae5`):** `Pass` (`Backend Check & Lint` với `9/9` Unit Test Pass, `Frontend Build Check` thành công, `Automation Deploy` xanh).

---

## 4. Kết quả Kiểm thử, Kiểm chứng Bug cũ & Bug mới phát hiện
- **Tổng hợp `docs/testing/TEST_CASES.csv`:** `40 Test Cases` (**`38 PASS` | `2 FAIL`**).
- **Unit Test Backend (`npm test`):** **`9 / 9 PASS`** (`Product`: 3, `Auth`: 4, `Cache`: 2).
- **Kiểm chứng lại các lỗi đã ghi nhận từ Sprint 2:**
  - Lỗi thiếu route `GET /api/products/:id` (từ `KCPM-29`): **Đã bổ sung & Pass** (`KCPM-42`, kèm 3 Unit Test).
  - 5 lỗi giao diện & API `/cart` (từ `KCPM-32` / `KCPM-41`): **Đã kiểm chứng lại toàn bộ 5/5 đều PASS** (`TC_CART_05`–`TC_CART_09` trong `KCPM-45`).
- **Bug mới phát hiện trong Sprint 3 (`KCPM-43`):**
  | Test Case ID | Mô tả lỗi | Thực tế | Trạng thái |
  | :--- | :--- | :--- | :---: |
  | `TC_PROD_07` | Tìm kiếm với ký tự đặc biệt `(` (`GET /api/products/search?name=%28`) | Trả về `HTTP 500` (*Loi server khi tim kiem san pham*) do chưa escape ký tự regex | Open (Fix Sprint 4) |
  | `TC_PROD_08` | Tìm kiếm với chuỗi `.*` (`GET /api/products/search?name=.*`) | Trả về `total=90` thay vì `0` do `.*` bị hiểu là biểu thức chính quy | Open (Fix Sprint 4) |

---

## 5. Kế hoạch Sprint 4 (Tuần tới — Bắt đầu Thứ 7)
- **Sửa lỗi tìm kiếm từ Sprint 3 (`TC_PROD_07`, `TC_PROD_08`):** Escape ký tự đặc biệt regex trong `product.controller.js`, bổ sung Unit Test và kiểm chứng lại PASS.
- **Kiểm thử tự động với Postman & CSV:** Chạy Postman Collection Runner tự động import `data_flow1_login.csv` và `data_flow2_search.csv`.
- **Kiểm thử tải & chất lượng mã nguồn:** Thực hành đo hiệu năng (Virtual Users, Duration, Response Time / Error Rate), phân tích tĩnh (SonarQube) và kiểm thử E2E (CodeceptJS) theo lộ trình môn học.
