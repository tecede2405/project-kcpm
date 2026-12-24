# TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)
## Dự án: UTH Mobile Shop — Hệ thống Thương mại Điện tử Thiết bị Di động

---

## 1. Giới thiệu
### 1.1. Mục đích
Tài liệu này đặc tả đầy đủ các yêu cầu chức năng, phi chức năng, mô hình nghiệp vụ (Use Case, Sequence, Activity, State, ERD) và quy tắc ràng buộc dữ liệu cho hệ thống **UTH Mobile Shop** — ứng dụng web bán lẻ điện thoại, laptop, máy tính bảng và phụ kiện, phục vụ môn học **Kiểm Chứng Phần Mềm**.

### 1.2. Phạm vi & Kiến trúc hệ thống
Hệ thống gồm 2 thành phần chính trong mô hình Client–Server:
- **Backend (`backend/`):** RESTful API xây dựng theo kiến trúc **MVC** trên Node.js, Express 5, MongoDB (Mongoose), xác thực JWT và tối ưu hiệu năng bằng `node-cache` + HTTP `Cache-Control` + `compression` (gzip/brotli).
- **Frontend (`frontend/`):** Single Page Application (SPA) xây dựng trên React 19, React Router v7, Ant Design, React-Bootstrap, Chart.js.

![Sơ đồ Kiến trúc hệ thống](./images/02_system_architecture.png)

---

## 2. Tác nhân hệ thống (Actors) & Đặc tả Use Case
| Tác nhân | Mô tả | Quyền hạn |
| :--- | :--- | :--- |
| **Khách (Guest)** | Người dùng chưa đăng nhập | Xem/lọc/tìm kiếm sản phẩm, xem chi tiết, đăng ký, đăng nhập |
| **Khách hàng (User)** | Người dùng đã đăng nhập (`role: "user"`) | Toàn bộ quyền Guest + Quản lý giỏ hàng, đặt hàng, xem lịch sử & hủy đơn `pending` |
| **Quản trị viên (Admin)** | Tài khoản quản trị (`role: "admin"`) | Quản lý CRUD sản phẩm, đổi trạng thái, duyệt đơn hàng, xem Dashboard thống kê |

### 2.1. Sơ đồ Use Case tổng quát (Use Case Diagram)
![Sơ đồ Use Case tổng quát](./images/01_use_case_diagram.png)

### 2.2. Bảng Đặc tả Use Case chi tiết (Use Case Specification)
| Mã UC | Tên Use Case | Tác nhân | Tiền điều kiện | Luồng sự kiện chính | Luồng ngoại lệ | Hậu điều kiện |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `UC1` | Đăng ký / Đăng nhập | Guest, User, Admin | Email chưa tồn tại (đăng ký) hoặc đã tồn tại (đăng nhập) | Nhập thông tin → gửi `/api/auth/register` hoặc `/login` → nhận JWT `token` | Thiếu trường (`400`), trùng email (`400`), sai mật khẩu (`401`), không tồn tại (`404`) | User được lưu (bcrypt hash) hoặc nhận JWT hạn `1d` |
| `UC2` | Xem & Lọc sản phẩm | Guest, User | DB có sản phẩm `status: "active"`, `deleted: false` | Mở Trang chủ hoặc chọn hãng trên Sidebar → gọi API sản phẩm (qua Cache) | Không có sản phẩm thuộc danh mục (`404`) | Hiển thị danh sách sản phẩm khớp điều kiện |
| `UC3` | Tìm kiếm sản phẩm | Guest, User | Có từ khóa tìm kiếm `name` | Nhập từ khóa trên Header → gọi `GET /api/products/search?name=` | Thiếu tham số `name` (`400`) | Trả về danh sách sản phẩm khớp tên (không phân biệt hoa thường) |
| `UC4` | Xem chi tiết sản phẩm | Guest, User | Chọn 1 sản phẩm từ danh sách | Điều hướng tới `/products/detail/:id`, hiển thị ảnh, giá, thông số kỹ thuật | Reload trực tiếp URL khi BE chưa có `GET /api/products/:id` (`404`) | Hiển thị đầy đủ thông tin sản phẩm |
| `UC5` | Quản lý giỏ hàng | User | Đã đăng nhập (có Bearer token) | Thêm sản phẩm, tăng/giảm số lượng, xóa 1 món hoặc xóa toàn bộ giỏ | Không có token (`401`), token lỗi (`403`), sản phẩm không có trong giỏ (`404`) | `user.cart` được cập nhật đồng bộ trong DB & UI |
| `UC6` | Đặt hàng (COD / Store) | User | Đã đăng nhập, giỏ hàng có ≥ 1 sản phẩm | Chọn phương thức `cod` hoặc `store`, nhập thông tin nhận → `POST /api/orders` | Giỏ hàng rỗng `items: []` (`400`), thiếu thông tin bắt buộc (`500`) | Tạo `Order` (`status: "pending"`), xóa rỗng `user.cart`, xóa cache Dashboard |
| `UC7` | Xem lịch sử & Hủy đơn | User | Đã đăng nhập, có đơn hàng | Xem danh sách tại `/order-history`; bấm Hủy đơn với đơn `pending` | Đơn không ở trạng thái `pending` hoặc không thuộc user (`404`) | Đơn chuyển sang `status: "cancelled"`, xóa cache Dashboard |
| `UC8` | Quản lý sản phẩm (CRUD) | Admin | Đăng nhập với `role: "admin"` | Xem phân trang (`/page/:page`), tạo, sửa, đổi trạng thái, xóa mềm (`deleted: true`) | User thường gọi API (`403`), không tìm thấy sản phẩm (`404`) | Dữ liệu sản phẩm cập nhật & tự động xóa cache `products:` |
| `UC9` | Duyệt đơn hàng | Admin | Đăng nhập với `role: "admin"`, có đơn `pending` | Xem danh sách đơn → lọc trạng thái → bấm Duyệt (`PATCH .../confirm`) | Đơn không ở trạng thái `pending` (`400`), không tìm thấy (`404`) | Đơn chuyển `pending → confirmed`, xóa cache Dashboard |
| `UC10` | Xem Dashboard thống kê | Admin | Đăng nhập với `role: "admin"` | Mở `/admin` → gọi `GET /api/admin/dashboard` → hiển thị 4 KPI & 3 biểu đồ | User thường truy cập (`403`) | Trả về `revenueByMonth`, `orderStatus`, `topProducts` (cached 120s) |

---

## 3. Đặc tả 4 Main Flows (Sequence & Activity Diagrams)

### Flow 1: Authentication & Phân quyền (Auth Flow)
- **Mục tiêu:** Cho phép người dùng đăng ký, đăng nhập và bảo vệ các API riêng tư theo vai trò (`user` / `admin`).
- **Luồng chính:**
  1. Người dùng gửi `POST /api/auth/register` (`username`, `email`, `password`).
  2. Hệ thống kiểm tra trùng `email`, hash mật khẩu bằng `bcryptjs` (`saltRounds = 10`) và lưu vào MongoDB.
  3. Người dùng gửi `POST /api/auth/login` (`email`, `password`).
  4. Hệ thống đối chiếu mật khẩu; nếu hợp lệ trả về JWT `token` (hạn `1d`, payload `{ id, role }`) và thông tin `user`.
  5. Khi gọi API cần xác thực, middleware `verifyToken` kiểm tra `Authorization: Bearer <token>`, và `verifyAdmin` kiểm tra `req.user.role === "admin"`.

![Sequence Diagram Flow 1 - Auth](./images/03_sequence_flow1_auth.png)

### Flow 2: Khám phá, Lọc & Tìm kiếm Sản phẩm (Product Discovery Flow)
- **Mục tiêu:** Cho phép khách hàng duyệt danh mục, lọc theo hãng/loại và tìm kiếm sản phẩm với tốc độ phản hồi nhanh.
- **Luồng chính:**
  1. Trang chủ gọi song song `GET /api/products/category/smartphone`, `laptop`, `tablet` (giới hạn 20 sản phẩm/danh mục).
  2. Lọc theo Sidebar (`GET /api/products?category=...&brand=...`) hoặc theo % giảm giá (`GET /api/products/discount/:percentage`).
  3. Tìm kiếm từ khóa theo tên (`GET /api/products/search?name=...`).
  4. Backend phục vụ qua tầng In-memory Cache (`node-cache`, TTL 30s–60s) + MongoDB Compound Index + `.lean()` + HTTP `Cache-Control`.

![Sequence Diagram Flow 2 - Product Cache](./images/04_sequence_flow2_product_cache.png)

### Flow 3: Giỏ hàng & Đặt / Hủy Đơn hàng (Cart & Checkout Flow)
- **Mục tiêu:** Cho phép khách hàng thêm/sửa/xóa sản phẩm trong giỏ, đặt hàng (COD hoặc nhận tại cửa hàng) và theo dõi/hủy đơn.

![Sequence Diagram Flow 3 - Cart & Order](./images/05_sequence_flow3_cart_order.png)

#### Sơ đồ Hoạt động Quy trình Đặt hàng (Activity Diagram — Checkout Flow)
![Activity Diagram - Checkout Flow](./images/07_activity_checkout.png)

### Flow 4: Quản trị Sản phẩm, Duyệt đơn & Dashboard (Admin & Analytics Flow)
- **Mục tiêu:** Giúp Admin quản lý kho sản phẩm, xử lý đơn hàng và theo dõi doanh thu.

![Sequence Diagram Flow 4 - Admin & Dashboard](./images/06_sequence_flow4_admin_dashboard.png)

---

## 4. Sơ đồ Chuyển đổi Trạng thái (State Machine Diagrams)
*(Bao gồm vòng đời trạng thái Đơn hàng `Order.status` và vòng đời trạng thái Sản phẩm `Product.status` & `deleted`)*

![Sơ đồ chuyển đổi trạng thái Đơn hàng & Sản phẩm](./images/08_state_order_product.png)

---

## 5. Quy tắc Nghiệp vụ & Ràng buộc Dữ liệu (Business & Validation Rules)
*(Cơ sở để thiết kế Test Case theo kỹ thuật Phân vùng tương đương & Giá trị biên)*

| Đối tượng | Trường / Quy tắc | Ràng buộc hợp lệ | Hành vi khi vi phạm |
| :--- | :--- | :--- | :--- |
| **User (Auth)** | `username`, `email`, `password` | Bắt buộc nhập đủ cả 3; `email` duy nhất (`unique`) | Thiếu trường → `400`; Trùng email → `400`; Sai mật khẩu → `401` |
| **JWT Token** | `Authorization` header | `Bearer <token>`, hạn `1d`, Admin cần `role === "admin"` | Thiếu token → `401`; Token sai/hết hạn hoặc User gọi Admin API → `403` |
| **Cart** | `quantity` | Số nguyên dương (`>= 1`); thêm trùng `productId` tự cộng dồn | UI khóa nút `-` khi `quantity <= 1`; khóa thao tác khi đang gửi `PATCH` |
| **Order** | `items`, `method`, `status` | `items.length >= 1`; `method` thuộc `["cod", "store"]` | `items` rỗng → `400`; chỉ hủy/duyệt được đơn khi `status === "pending"` |
| **Product** | `price`, `discount`, `stock` | `price`, `stock` kiểu `Number` bắt buộc; `discount` mặc định `0` | Thiếu trường bắt buộc → `400`; chỉ sản phẩm `deleted: false, status: "active"` hiện ở Client |
| **Pagination** | `page`, `limit` | `page >= 1`, `limit >= 1` (FE Admin mặc định `limit = 8`, BE mặc định `5`) | Giá trị `< 1` tự chuẩn hóa về `1` |

---

## 6. Thiết kế Cơ sở dữ liệu (MongoDB / Mongoose) & Sơ đồ ERD
![Sơ đồ ERD MongoDB](./images/09_erd_database.png)
- **Collection `users`:** `_id`, `username`, `email` (unique), `password` (bcrypt hash), `role` (`"user" | "admin"`), `cart` (`[{ productId, quantity }]`).
- **Collection `products`:** `_id`, `name`, `brand`, `category`, `price`, `discount`, `stock`, `thumbnail`, `images[]`, `specs` (`screen`, `chip`, `ram`, `storage`, `battery`, `camera`, `weight`), `description`, `status` (`"active" | "inactive" | "coming"`), `deleted` (Boolean), `createdAt`, `updatedAt`.
  - *Indexes:* `{ deleted: 1, status: 1, category: 1 }`, `{ deleted: 1, status: 1, discount: -1 }`, `{ deleted: 1, status: 1, brand: 1 }`, `{ deleted: 1, createdAt: 1, _id: 1 }`.
- **Collection `orders`:** `_id`, `userId` (ref `User`), `items` (`[{ productId, quantity, price }]`), `method` (`"cod" | "store"`), `info` (`name`, `phone`, `address`, `date`, `time`), `total`, `status` (`"pending" | "confirmed" | "completed" | "cancelled"`), `createdAt`, `updatedAt`.
  - *Indexes:* `{ userId: 1, createdAt: -1 }`, `{ status: 1, createdAt: 1 }`.

---

## 7. Đặc tả RESTful API
| Nhóm | Method | Endpoint | Xác thực | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| Health | `GET` | `/` | Public | Kiểm tra trạng thái server |
| Auth | `POST` | `/api/auth/register` | Public | Đăng ký tài khoản mới |
| Auth | `POST` | `/api/auth/login` | Public | Đăng nhập & nhận JWT token |
| Products | `GET` | `/api/products` | Public | Lấy tất cả sản phẩm `active` hoặc lọc theo query (Cached 60s) |
| Products | `GET` | `/api/products/search?name=` | Public | Tìm kiếm sản phẩm theo tên (Cached 30s) |
| Products | `GET` | `/api/products/category/:category` | Public | Lấy tối đa 20 sản phẩm theo danh mục (Cached 60s) |
| Products | `GET` | `/api/products/discount/:percentage` | Public | Lấy tối đa 10 sản phẩm giảm giá trên X% (Cached 60s) |
| Cart | `GET` | `/api/users/cart` | Bearer Token | Lấy giỏ hàng hiện tại |
| Cart | `POST` | `/api/users/cart` | Bearer Token | Thêm sản phẩm vào giỏ |
| Cart | `PATCH` | `/api/users/cart/:productId` | Bearer Token | Cập nhật số lượng trong giỏ |
| Cart | `DELETE` | `/api/users/cart/clear` | Bearer Token | Xóa toàn bộ giỏ hàng |
| Cart | `DELETE` | `/api/users/cart/:productId` | Bearer Token | Xóa 1 sản phẩm khỏi giỏ |
| Orders | `POST` | `/api/orders` | Bearer Token | Đặt hàng & làm trống giỏ hàng |
| Orders | `GET` | `/api/orders` | Bearer Token | Lấy lịch sử đơn hàng của user |
| Orders | `PATCH` | `/api/orders/:id/cancel` | Bearer Token | Hủy đơn hàng `pending` |
| Admin | `GET` | `/api/admin/products` | Admin Token | Danh sách sản phẩm phân trang + tìm kiếm |
| Admin | `GET` | `/api/admin/products/:id` | Admin Token | Chi tiết sản phẩm theo ID |
| Admin | `POST` | `/api/admin/products` | Admin Token | Tạo sản phẩm mới (xóa cache `products:`) |
| Admin | `PUT` | `/api/admin/products/:id` | Admin Token | Cập nhật sản phẩm (xóa cache `products:`) |
| Admin | `PATCH` | `/api/admin/products/:id/status` | Admin Token | Đổi trạng thái sản phẩm (xóa cache `products:`) |
| Admin | `DELETE` | `/api/admin/products/:id` | Admin Token | Xóa mềm sản phẩm (xóa cache `products:`) |
| Admin | `GET` | `/api/admin/orders` | Admin Token | Lấy toàn bộ đơn hàng |
| Admin | `PATCH` | `/api/admin/orders/:id/confirm` | Admin Token | Duyệt đơn hàng `pending → confirmed` (xóa cache `dashboard:`) |
| Admin | `GET` | `/api/admin/dashboard` | Admin Token | Thống kê doanh thu, đơn hàng, top sản phẩm (Cached 120s) |

> **Ghi chú Review tĩnh (Sprint 2 — `KCPM-29`):** Frontend (`product-detail/index.js`) gọi `GET /api/products/:id` khi F5 trang chi tiết sản phẩm, nhưng Backend `products.route.js` hiện chưa khai báo route này (cần bổ sung ở Sprint sửa lỗi).

---

## 8. Yêu cầu Phi chức năng (Non-Functional Requirements)
- **Bảo mật:** Mật khẩu hash bằng `bcryptjs`, API riêng tư kiểm tra JWT + Role (`verifyToken`, `verifyAdmin`), không lưu `.env` lên Git.
- **Hiệu năng:** Nén gzip/brotli (`compression`), MongoDB Compound Index cho truy vấn lọc/sắp xếp, `.lean()`, In-memory cache + cache invalidation, trả header `X-Cache: HIT/MISS` và `Cache-Control`.
- **Kiểm thử & Tự động hóa:** Bộ Test Case cho 4 Main Flows (`docs/testing/TEST_CASES.csv`), Postman Collection (`docs/postman/MobileShop.postman_collection.json`), GitHub Actions CI/CD kiểm tra cú pháp Backend & build Frontend tự động.
