# TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)
## Dự án: UTH Mobile Shop — Hệ thống Thương mại Điện tử Thiết bị Di động

---

## 1. Giới thiệu
### 1.1. Mục đích
Tài liệu này đặc tả các yêu cầu chức năng và phi chức năng cho hệ thống **UTH Mobile Shop** — ứng dụng web bán lẻ điện thoại, laptop, máy tính bảng và phụ kiện, phục vụ môn học **Kiểm Chứng Phần Mềm**.

### 1.2. Phạm vi hệ thống
Hệ thống gồm 2 thành phần chính trong mô hình Client–Server:
- **Backend (`backend/`):** RESTful API xây dựng theo kiến trúc **MVC** trên Node.js, Express 5, MongoDB (Mongoose), xác thực JWT và tối ưu hiệu năng bằng in-memory cache + HTTP `Cache-Control` + `compression`.
- **Frontend (`frontend/`):** Single Page Application (SPA) xây dựng trên React 19, React Router v7, Ant Design, React-Bootstrap, Chart.js.

---

## 2. Tác nhân hệ thống (Actors) & Sơ đồ Use Case
| Tác nhân | Mô tả | Quyền hạn |
| :--- | :--- | :--- |
| **Khách (Guest)** | Người dùng chưa đăng nhập | Xem/lọc/tìm kiếm sản phẩm, xem chi tiết, đăng ký, đăng nhập |
| **Khách hàng (User)** | Người dùng đã đăng nhập (`role: "user"`) | Toàn bộ quyền Guest + Quản lý giỏ hàng, đặt hàng, xem lịch sử & hủy đơn `pending` |
| **Quản trị viên (Admin)** | Tài khoản quản trị (`role: "admin"`) | Quản lý CRUD sản phẩm, đổi trạng thái, duyệt đơn hàng, xem Dashboard thống kê |

### 2.1. Sơ đồ Use Case tổng quát (Use Case Diagram)
```mermaid
flowchart LR
    Guest(["Khách (Guest)"])
    User(["Khách hàng (User)"])
    Admin(["Quản trị viên (Admin)"])

    subgraph System["Hệ thống UTH Mobile Shop"]
        UC1["Đăng ký / Đăng nhập"]
        UC2["Xem & Lọc sản phẩm"]
        UC3["Tìm kiếm sản phẩm"]
        UC4["Xem chi tiết sản phẩm"]
        UC5["Quản lý giỏ hàng"]
        UC6["Đặt hàng (COD / Store)"]
        UC7["Xem lịch sử & Hủy đơn pending"]
        UC8["Quản lý sản phẩm (CRUD)"]
        UC9["Duyệt đơn hàng"]
        UC10["Xem Dashboard thống kê"]
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3
    Guest --> UC4

    User -->|Kế thừa| Guest
    User --> UC5
    User --> UC6
    User --> UC7

    Admin --> UC1
    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
```

---

## 3. Đặc tả 4 Main Flows (Luồng nghiệp vụ chính)

### Flow 1: Authentication & Phân quyền (Auth Flow)
- **Mục tiêu:** Cho phép người dùng đăng ký, đăng nhập và bảo vệ các API riêng tư theo vai trò (`user` / `admin`).
- **Luồng chính:**
  1. Người dùng gửi `POST /api/auth/register` (`username`, `email`, `password`).
  2. Hệ thống kiểm tra trùng `email`, hash mật khẩu bằng `bcryptjs` (`saltRounds = 10`) và lưu vào MongoDB.
  3. Người dùng gửi `POST /api/auth/login` (`email`, `password`).
  4. Hệ thống đối chiếu mật khẩu; nếu hợp lệ trả về JWT `token` (hạn `1d`, payload `{ id, role }`) và thông tin `user`.
  5. Khi gọi API cần xác thực, middleware `verifyToken` kiểm tra `Authorization: Bearer <token>`, và `verifyAdmin` kiểm tra `req.user.role === "admin"`.

```mermaid
sequenceDiagram
    actor U as Client
    participant FE as React Frontend
    participant BE as Express API
    participant DB as MongoDB

    U->>FE: Nhập email & password
    FE->>BE: POST /api/auth/login
    BE->>DB: User.findOne({ email })
    DB-->>BE: User document (hashed password)
    BE->>BE: bcrypt.compare() & jwt.sign()
    BE-->>FE: 200 OK { token, user }
    FE->>FE: Lưu token vào localStorage
```

### Flow 2: Khám phá, Lọc & Tìm kiếm Sản phẩm (Product Discovery Flow)
- **Mục tiêu:** Cho phép khách hàng duyệt danh mục, lọc theo hãng/loại và tìm kiếm sản phẩm với tốc độ phản hồi nhanh.
- **Luồng chính:**
  1. Trang chủ gọi song song `GET /api/products/category/smartphone`, `laptop`, `tablet` (giới hạn 20 sản phẩm/danh mục).
  2. Lọc theo Sidebar (`GET /api/products?category=...&brand=...`) hoặc theo % giảm giá (`GET /api/products/discount/:percentage`).
  3. Tìm kiếm từ khóa theo tên (`GET /api/products/search?name=...`).
  4. Backend phục vụ qua tầng In-memory Cache (`node-cache`, TTL 30s–60s) + MongoDB Compound Index + `.lean()` + HTTP `Cache-Control`.

```mermaid
sequenceDiagram
    actor U as Client
    participant FE as React Frontend
    participant Cache as NodeCache
    participant DB as MongoDB

    U->>FE: Mở Trang chủ / Tìm kiếm
    FE->>Cache: GET /api/products/category/smartphone
    alt Cache HIT
        Cache-->>FE: Trả dữ liệu ngay (X-Cache: HIT)
    else Cache MISS
        Cache->>DB: Product.find().lean()
        DB-->>Cache: Danh sách sản phẩm
        Cache-->>FE: Lưu TTL 60s & trả về (X-Cache: MISS)
    end
```

### Flow 3: Giỏ hàng & Đặt / Hủy Đơn hàng (Cart & Checkout Flow)
- **Mục tiêu:** Cho phép khách hàng thêm/sửa/xóa sản phẩm trong giỏ, đặt hàng (COD hoặc nhận tại cửa hàng) và theo dõi/hủy đơn.
- **Luồng chính:**
  1. Thêm vào giỏ (`POST /api/users/cart`), xem giỏ (`GET /api/users/cart`), tăng/giảm số lượng (`PATCH /api/users/cart/:productId`), xóa sản phẩm (`DELETE /api/users/cart/:productId`) hoặc xóa hết (`DELETE /api/users/cart/clear`).
  2. Tại Checkout, người dùng chọn phương thức (`cod` hoặc `store`), nhập thông tin người nhận và gọi `POST /api/orders`.
  3. Backend lưu `Order` với trạng thái mặc định `pending`, tự động làm trống `user.cart` và xóa cache Dashboard.
  4. Người dùng xem lịch sử (`GET /api/orders`) và có thể hủy đơn khi `status === "pending"` (`PATCH /api/orders/:id/cancel`).

```mermaid
sequenceDiagram
    actor U as User
    participant FE as React Frontend
    participant BE as Express API
    participant DB as MongoDB

    U->>FE: Xác nhận đặt hàng (/checkout)
    FE->>BE: POST /api/orders (Bearer token)
    BE->>DB: Order.save() (status = pending)
    BE->>DB: User.updateOne({ $set: { cart: [] } })
    BE->>BE: Xóa cache dashboard
    BE-->>FE: 201 Created { order }
    U->>FE: Hủy đơn pending (/order-history)
    FE->>BE: PATCH /api/orders/:id/cancel
    BE->>DB: Order.findOneAndUpdate(status -> cancelled)
    BE-->>FE: 200 OK
```

### Flow 4: Quản trị Sản phẩm, Duyệt đơn & Dashboard (Admin & Analytics Flow)
- **Mục tiêu:** Giúp Admin quản lý kho sản phẩm, xử lý đơn hàng và theo dõi doanh thu.
- **Luồng chính:**
  1. Admin xem danh sách có phân trang & tìm kiếm (`GET /api/admin/products?page=&limit=&name=`), tạo mới (`POST`), chỉnh sửa (`PUT`), đổi trạng thái `active/inactive/coming` (`PATCH .../status`), xóa mềm (`DELETE`). Mọi thao tác ghi tự động invalidate cache `products:`.
  2. Admin xem toàn bộ đơn hàng (`GET /api/admin/orders`) và duyệt đơn `pending` → `confirmed` (`PATCH /api/admin/orders/:id/confirm`), tự động invalidate cache `dashboard:`.
  3. Admin xem biểu đồ doanh thu theo tháng, tỷ lệ trạng thái đơn và Top 5 sản phẩm bán chạy (`GET /api/admin/dashboard`, cached 120s).

```mermaid
sequenceDiagram
    actor A as Admin
    participant FE as Admin UI
    participant BE as Express API
    participant DB as MongoDB

    A->>FE: Thêm / Sửa / Xóa sản phẩm
    FE->>BE: POST/PUT/DELETE /api/admin/products
    BE->>DB: Cập nhật collection products
    BE->>BE: Invalidate cache products
    BE-->>FE: 200/201 OK
    A->>FE: Mở Dashboard (/admin)
    FE->>BE: GET /api/admin/dashboard
    BE->>DB: Aggregate doanh thu, trạng thái, top 5
    BE-->>FE: 200 OK (cached 120s)
```

---

## 4. Thiết kế Cơ sở dữ liệu (MongoDB / Mongoose) & Sơ đồ ERD
```mermaid
erDiagram
    USER ||--o{ ORDER : "places"
    USER {
        ObjectId _id PK
        String username
        String email UK
        String password
        String role
        Array cart
    }
    PRODUCT {
        ObjectId _id PK
        String name
        String brand
        String category
        Number price
        Number discount
        Number stock
        String status
        Boolean deleted
    }
    ORDER {
        ObjectId _id PK
        ObjectId userId FK
        Array items
        String method
        Object info
        Number total
        String status
    }
    ORDER }o--|{ PRODUCT : "contains"
```
- **Collection `users`:** `_id`, `username`, `email` (unique), `password` (bcrypt hash), `role` (`"user" | "admin"`), `cart` (`[{ productId, quantity }]`).
- **Collection `products`:** `_id`, `name`, `brand`, `category`, `price`, `discount`, `stock`, `thumbnail`, `images[]`, `specs` (`screen`, `chip`, `ram`, `storage`, `battery`, `camera`, `weight`), `description`, `status` (`"active" | "inactive" | "coming"`), `deleted` (Boolean), `createdAt`, `updatedAt`.
- **Collection `orders`:** `_id`, `userId` (ref `User`), `items` (`[{ productId, quantity, price }]`), `method` (`"cod" | "store"`), `info` (`name`, `phone`, `address`, `date`, `time`), `total`, `status` (`"pending" | "confirmed" | "completed" | "cancelled"`), `createdAt`, `updatedAt`.

---

## 5. Đặc tả RESTful API
| Nhóm | Method | Endpoint | Xác thực | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| Health | `GET` | `/` | Public | Kiểm tra trạng thái server |
| Auth | `POST` | `/api/auth/register` | Public | Đăng ký tài khoản mới |
| Auth | `POST` | `/api/auth/login` | Public | Đăng nhập & nhận JWT token |
| Products | `GET` | `/api/products` | Public | Lấy tất cả sản phẩm `active` hoặc lọc theo query |
| Products | `GET` | `/api/products/search?name=` | Public | Tìm kiếm sản phẩm theo tên |
| Products | `GET` | `/api/products/category/:category` | Public | Lấy tối đa 20 sản phẩm theo danh mục |
| Products | `GET` | `/api/products/discount/:percentage` | Public | Lấy tối đa 10 sản phẩm giảm giá trên X% |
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
| Admin | `POST` | `/api/admin/products` | Admin Token | Tạo sản phẩm mới |
| Admin | `PUT` | `/api/admin/products/:id` | Admin Token | Cập nhật sản phẩm |
| Admin | `PATCH` | `/api/admin/products/:id/status` | Admin Token | Đổi trạng thái sản phẩm |
| Admin | `DELETE` | `/api/admin/products/:id` | Admin Token | Xóa mềm sản phẩm |
| Admin | `GET` | `/api/admin/orders` | Admin Token | Lấy toàn bộ đơn hàng |
| Admin | `PATCH` | `/api/admin/orders/:id/confirm` | Admin Token | Duyệt đơn hàng |
| Admin | `GET` | `/api/admin/dashboard` | Admin Token | Thống kê doanh thu, đơn hàng, top sản phẩm |

---

## 6. Yêu cầu Phi chức năng (Non-Functional Requirements)
- **Bảo mật:** Mật khẩu hash bằng `bcryptjs`, API riêng tư kiểm tra JWT + Role (`verifyToken`, `verifyAdmin`), không lưu `.env` lên Git.
- **Hiệu năng:** Nén gzip/brotli (`compression`), MongoDB index cho truy vấn lọc/sắp xếp, `.lean()`, In-memory cache + cache invalidation, trả header `X-Cache: HIT/MISS`.
- **Kiểm thử & Tự động hóa:** Bộ Test Case cho 4 Main Flows, Postman Collection kiểm thử API tự động, GitHub Actions CI/CD kiểm tra build & auto-deploy.
