# BÁO CÁO KIỂM THỬ PHẦN MỀM (TEST REPORT)
## Dự án: UTH Mobile Shop

---

## 1. Phương pháp thiết kế Test Case
Bộ Test Case (`docs/testing/TEST_CASES.csv`, tổng cộng **24 Test Cases**) được thiết kế kết hợp các kỹ thuật kiểm thử hộp đen (Black-box Testing):
1. **Phân vùng tương đương (Equivalence Partitioning):** Phân chia dữ liệu hợp lệ / không hợp lệ cho Email, Password, số lượng giỏ hàng, trạng thái đơn hàng.
2. **Phân tích giá trị biên (Boundary Value Analysis):** Kiểm tra số lượng giỏ hàng (`quantity >= 1`), phân trang (`page = 1`, trang cuối khi xóa hết phần tử), giới hạn sản phẩm (`limit = 20` theo danh mục, `limit = 10` giảm giá).
3. **Chuyển đổi trạng thái (State Transition Testing):**
   - Đơn hàng: `pending` → `confirmed` (Admin duyệt) hoặc `pending` → `cancelled` (User hủy). Không cho phép hủy/duyệt lại đơn không ở trạng thái `pending`.
   - Sản phẩm: `active` ↔ `inactive` ↔ `coming`, và `deleted: false → true` (xóa mềm).
4. **Kiểm thử phân quyền (Authorization / Role-based Testing):** Xác minh Guest không gọi được API Cart/Order; User thường bị chặn `403` khi gọi API `/api/admin/*`.

---

## 2. Quy trình thực thi kiểm thử
### 2.1. Kiểm thử API tự động bằng Postman
1. Mở **Postman** → chọn **Import** → chọn file `docs/postman/MobileShop.postman_collection.json`.
2. Kiểm tra biến Collection `baseUrl` (mặc định `http://localhost:5000/api`, hoặc đổi sang URL Render khi test production).
3. Chạy từng thư mục hoặc bấm **Run Collection** (Postman Collection Runner):
   - Các request `Login` tự động lưu `userToken` và `adminToken` vào Collection Variables.
   - Các request `Get Products`, `Create Order` tự động lưu `productId` và `orderId` để chuỗi test chạy liên hoàn qua cả **4 Main Flows**.

### 2.2. Kiểm thử giao diện & Network trên trình duyệt (Chrome DevTools)
- Kiểm tra responsive trên **Desktop (`1440px`)** và **Mobile (`375px`)**.
- Kiểm tra tab **Network** xác nhận không còn lỗi spam `GET /api/users/cart`, đồng thời kiểm tra header `X-Cache: HIT/MISS` và `Content-Encoding: gzip` từ Backend.

---

## 3. Kết quả thực thi tổng hợp
| Main Flow | Tổng số TC | Pass | Fail | Tỷ lệ đạt | Người thực hiện |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Flow 1: Auth & Phân quyền** | 6 | 6 | 0 | 100% | Trương Gia Thinh |
| **Flow 2: Khám phá, Lọc & Tìm kiếm** | 5 | 5 | 0 | 100% | Trần Thị Kiều |
| **Flow 3: Giỏ hàng & Đặt/Hủy đơn** | 7 | 7 | 0 | 100% | Lý Tấn Đạt & Mông Ngọc Quang |
| **Flow 4: Quản trị Admin & Dashboard** | 6 | 6 | 0 | 100% | Phan Quang Thoại & Trần Phạm Đức Dũng |
| **Tổng cộng** | **24** | **24** | **0** | **100%** | — |
