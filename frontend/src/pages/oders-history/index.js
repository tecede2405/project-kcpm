import { useEffect, useState, useMemo } from "react";
import { Spinner, Badge, Button } from "react-bootstrap";
import { Pagination } from "antd";
import { FaHistory, FaShoppingBag } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "../cart/style.css";

function OrderHistoryPage() {
  const API_URL = process.env.REACT_APP_API_URL;
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 5;
  const token = localStorage.getItem("token");

  const statusMap = {
    pending: { color: "secondary", label: "Đang chờ xác nhận" },
    confirmed: { color: "primary", label: "Đã xác nhận" },
    completed: { color: "success", label: "Đã hoàn tất" },
    cancelled: { color: "danger", label: "Đã hủy" },
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchOrders = async () => {
      try {
        const res = await fetch(`${API_URL}/orders`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("Không thể tải đơn hàng");

        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          Swal.fire({
            icon: "error",
            title: "Lỗi khi tải lịch sử đơn hàng",
            text: err.message,
          });
        }
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchOrders();
    else setLoading(false);

    return () => controller.abort();
  }, [token, API_URL]);

  const handleCancelOrder = async (orderId) => {
    const confirm = await Swal.fire({
      title: "Bạn có chắc muốn hủy đơn hàng này?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Có, hủy đơn",
      cancelButtonText: "Không",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await fetch(`${API_URL}/orders/${orderId}/cancel`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error("Không thể hủy đơn hàng");

        Swal.fire({
          icon: "success",
          title: "Đã hủy đơn hàng thành công",
          timer: 2000,
          showConfirmButton: false,
        });

        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, status: "cancelled" } : o))
        );
      } catch (err) {
        Swal.fire({
          icon: "error",
          title: "Lỗi khi hủy đơn hàng",
          text: err.message,
        });
      }
    }
  };

  const getDiscountedPrice = (item) => {
    const price = item.price || item.productId?.price || 0;
    const discount = item.productId?.discount || 0;
    return price * (1 - discount / 100);
  };

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * limit;
    return filteredOrders.slice(start, start + limit);
  }, [filteredOrders, page]);

  const filterTabs = [
    { key: "all", label: "Tất cả" },
    { key: "pending", label: "Chờ xác nhận" },
    { key: "confirmed", label: "Đã xác nhận" },
    { key: "completed", label: "Hoàn tất" },
    { key: "cancelled", label: "Đã hủy" },
  ];

  return (
    <div className="shop-page-wrap">
      <div className="shop-page-header">
        <div>
          <h2 className="shop-page-title">
            <FaHistory />
            <span>Lịch sử mua hàng</span>
          </h2>
          <p className="shop-page-subtitle">
            {filteredOrders.length} đơn hàng
          </p>
        </div>

        <div className="admin-filter-pills">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`admin-filter-pill ${statusFilter === tab.key ? "active" : ""}`}
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : paginatedOrders.length === 0 ? (
        <div className="shop-empty-card">
          <div className="shop-empty-icon">
            <FaShoppingBag />
          </div>
          <h5 className="fw-bold mb-2">Chưa có đơn hàng nào</h5>
          <p className="text-muted mb-3">
            Các đơn hàng bạn đã đặt sẽ hiển thị đầy đủ tại đây.
          </p>
          <Button variant="primary" onClick={() => navigate("/")}>
            Mua sắm ngay
          </Button>
        </div>
      ) : (
        <>
          <div className="order-history-list">
            {paginatedOrders.map((order) => {
              const statusInfo = statusMap[order.status] || {
                color: "secondary",
                label: "Không xác định",
              };

              return (
                <div className="order-history-card" key={order._id}>
                  <div className="order-card-header">
                    <div className="order-card-meta">
                      <span className="fw-semibold text-dark">
                        Ngày đặt: {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                      <span className="order-method-tag">
                        {order.method === "cod" ? "Giao tận nơi (COD)" : "Nhận tại cửa hàng"}
                      </span>
                    </div>
                    <Badge bg={statusInfo.color}>{statusInfo.label}</Badge>
                  </div>

                  <div className="order-card-body">
                    <div className="order-items-list">
                      {order.items.map((item, idx) => {
                        const product = item.productId;
                        const unitPrice = getDiscountedPrice(item);

                        return (
                          <div className="order-line-item" key={product?._id || idx}>
                            <div className="order-line-left">
                              {product?.thumbnail && (
                                <img
                                  src={product.thumbnail}
                                  alt={product.name}
                                  className="order-line-thumb"
                                />
                              )}
                              <div>
                                <div className="fw-semibold text-dark">
                                  {product?.name || "Sản phẩm không xác định"}
                                </div>
                                <div className="small text-muted">
                                  {unitPrice.toLocaleString("vi-VN")}₫ × {item.quantity}
                                </div>
                              </div>
                            </div>
                            <div className="fw-bold text-danger">
                              {(unitPrice * item.quantity).toLocaleString("vi-VN")}₫
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="order-receiver-box">
                      <span>
                        <strong>Người nhận:</strong> {order.info?.name}
                      </span>
                      <span>
                        <strong>SĐT:</strong> {order.info?.phone}
                      </span>
                      {order.method === "cod" && order.info?.address && (
                        <span>
                          <strong>Địa chỉ:</strong> {order.info.address}
                        </span>
                      )}
                      {order.method === "store" && (
                        <span>
                          <strong>Lịch hẹn:</strong> {order.info?.date} {order.info?.time}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="order-card-footer">
                    <div className="fw-bold">
                      Tổng tiền:{" "}
                      <span className="text-danger fs-5">
                        {order.total.toLocaleString("vi-VN")}₫
                      </span>
                    </div>

                    {order.status === "pending" && (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleCancelOrder(order._id)}
                      >
                        Hủy đơn hàng
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredOrders.length > limit && (
            <div className="admin-pagination-wrap">
              <Pagination
                current={page}
                total={filteredOrders.length}
                pageSize={limit}
                showSizeChanger={false}
                showTotal={(t, range) => `${range[0]}–${range[1]} / ${t} đơn hàng`}
                onChange={(p) => setPage(p)}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default OrderHistoryPage;