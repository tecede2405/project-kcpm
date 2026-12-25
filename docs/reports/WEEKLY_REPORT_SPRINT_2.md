# BÁO CÁO TỔNG KẾT TUẦN (WEEKLY REPORT) — SPRINT 2

- **Thời gian Sprint:** `20/12/2026` → `26/12/2026`
- **Jira Task ID (Weekly Report):** `KCPM-41`
- **Người tổng hợp (Leader):** Phan Quang Thoại
- **Ngày họp Weekly Meeting:** `26/12/2026` (20:00)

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
- **Số Task cha hoàn thành:** `8 / 8` (`KCPM-28`, `KCPM-29`, `KCPM-30`, `KCPM-31`, `KCPM-32`, `KCPM-39`, `KCPM-40`, `KCPM-41`)
- **Tổng Story Points (SP) hoàn thành:** `15 / 15 SP`
- **Minh chứng:** Toàn bộ thành viên đã đính kèm ảnh chụp kết quả (Postman, UI, DevTools Network, GitHub Actions) trong phần **Comments** của từng Task/Subtask trên Jira.

### Tóm tắt công việc từng thành viên
| Thành viên | Task ID | Nội dung đã hoàn thành | Trạng thái |
| :--- | :--- | :--- | :---: |
| **Phan Quang Thoại** | `KCPM-28`, `KCPM-29`, `KCPM-41` | Import & test Postman; Review tĩnh `SRS.md`, bổ sung 9 sơ đồ Draw.io (`docs/srs/images/`); sửa 5 lỗi giỏ hàng theo feedback `KCPM-32`; tổng hợp Weekly Report | Done |
| **Trần Thị Kiều** | `KCPM-28`, `KCPM-30` | Import Postman; làm quen & chạy thử Flow 2 (Xem, lọc, tìm kiếm sản phẩm, kiểm tra `X-Cache: MISS/HIT`) | Done |
| **Trương Gia Thinh** | `KCPM-28`, `KCPM-31` | Import Postman; làm quen & chạy thử Flow 1 (Đăng ký, đăng nhập, kiểm tra mã `201/200/401/403`) | Done |
| **Lý Tấn Đạt** | `KCPM-28`, `KCPM-32` | Import Postman; rà soát chi tiết giao diện & Network trang `/cart` (phát hiện 5 điểm cải tiến quan trọng) | Done |
| **Mông Ngọc Quang** | `KCPM-28`, `KCPM-39` | Import Postman; rà soát luồng Đặt hàng COD/Store (`/checkout`) & Hủy đơn (`/order-history`) | Done |
| **Trần Phạm Đức Dũng** | `KCPM-28`, `KCPM-40` | Import Postman; kiểm tra GitHub Actions CI/CD (`backend-ci` và `frontend-ci` đều đạt) | Done |

---

## 3. Hoạt động GitHub & CI/CD
- **Repository:** `https://github.com/tecede2405/project-kcpm`
- **Các thay đổi nổi bật trong Sprint 2:**
  - `KCPM-29`: Hoàn thiện `docs/srs/SRS.md` kèm 9 ảnh sơ đồ Draw.io chuẩn UML/ERD (`Use Case`, `Architecture`, `4 Sequence`, `Activity`, `State Machine`, `ERD`).
  - `KCPM-41`: Sửa 5 vấn đề trang `/cart` từ feedback `KCPM-32` (chống gọi trùng `GET /api/users/cart`, thêm Spinner loading, sửa responsive ~1000px, thêm giới hạn tồn kho `stock`, hỗ trợ giảm về 0 kèm xác nhận xóa).
- **Trạng thái GitHub Actions (`ci-cd.yml`):** `Pass` (kiểm tra cú pháp Backend & build production React Frontend thành công).

---

## 4. Kết quả Rà soát, Kiểm thử & Vấn đề phát hiện
- **Review tĩnh SRS (`KCPM-29`):**
  - Phát hiện Frontend (`product-detail/index.js`) gọi `GET /api/products/:id` khi reload trực tiếp trang chi tiết nhưng Backend (`products.route.js`) chưa khai báo route này (ghi nhận fix ở Sprint 3).
- **Rà soát `/cart` (`KCPM-32`):**
  - Phát hiện gọi lặp `GET /api/users/cart` 3 lần, nháy "Giỏ hàng trống" khi reload, đè layout ở ~1000px, chưa chặn tồn kho và nút `(−)` ở số lượng 1 → **Đã sửa xong toàn bộ và verify build thành công trong `KCPM-41`.**

---

## 5. Kế hoạch Sprint 3 (Tuần tới — Bắt đầu Thứ 7)
- **Áp dụng Chương 4 (Kỹ thuật thiết kế Test):**
  - Cả nhóm thực hành tạo **branch riêng** theo mã Jira (`feat/KCPM-xx-...`), cập nhật chi tiết Test Case (Phân vùng tương đương, Giá trị biên, Chuyển trạng thái) vào `docs/testing/TEST_CASES.csv` và tạo **Pull Request** về `main`.
  - **Thoại & Dũng:** Bổ sung route `GET /api/products/:id` cho trang chi tiết sản phẩm và hỗ trợ review PR.
  - **Kiều & Thịnh:** Thiết kế & thực thi đầy đủ Test Case Flow 1 và Flow 2 trên Postman + UI.
  - **Đạt & Quang:** Thiết kế & thực thi đầy đủ Test Case Flow 3 (kiểm chứng lại các phần vừa sửa ở `/cart`, `/checkout`, `/order-history`).
