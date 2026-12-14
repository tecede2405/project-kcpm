import { useEffect, useState, useMemo } from "react";
import { Table, Button, Spinner, Badge } from "react-bootstrap";
import { Pagination } from "antd";
import { FaCheck } from "react-icons/fa";
import Swal from "sweetalert2";
import HeaderAdmin from "../../../components/HeaderAdmin";
import Footer from "../../../components/footer";
import "../products/style.css";

function AdminOrderPage() {
  const API_URL = process.env.REACT_APP_API_URL;
  const token = localStorage.getItem("token");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 8;

  useEffect(() => {
    const controller = new AbortController();

    const fetchOrders = async () => {
      try {
        const res = await fetch(`${API_URL}/admin/orders`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          Swal.fire({ icon: "error", title: "Lỗi", text: "Không thể tải đơn hàng" });
        }
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchOrders();
    return () => controller.abort();
  }, [token, API_URL]);

  const handleConfirm = async (id) => {
    const confirm = await Swal.fire({
      title: "Duyệt đơn hàng?",
      text: "Bạn có chắc muốn duyệt đơn này?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Duyệt",
      cancelButtonText: "Hủy",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`${API_URL}/admin/orders/${id}/confirm`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Không thể duyệt đơn");

      const updated = await res.json();
      setOrders((prev) =>
        prev.map((o) =>
          o._id === id ? { ...o, status: updated.order?.status || "confirmed" } : o
        )
      );

      Swal.fire({ icon: "success", title: "Đã duyệt đơn", timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Lỗi", text: err.message });
    }
  };

  const renderStatus = (status) => {
    const map = {
      pending: { color: "secondary", label: "Chờ duyệt" },
      confirmed: { color: "primary", label: "Đã duyệt" },
      completed: { color: "success", label: "Hoàn tất" },
      cancelled: { color: "danger", label: "Đã hủy" },
    };
    return <Badge bg={map[status]?.color || "secondary"}>{map[status]?.label || status}</Badge>;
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
    { key: "pending", label: "Chờ duyệt" },
    { key: "confirmed", label: "Đã duyệt" },
    { key: "completed", label: "Hoàn tất" },
    { key: "cancelled", label: "Đã hủy" },
  ];

  return (
    <>
      <HeaderAdmin />
      <div className="admin-products-page">
        <div className="container">
          <div className="admin-products-header">
            <div>
              <h2 className="admin-products-title">Quản lý đơn hàng</h2>
              <p className="admin-products-subtitle">
                Tổng cộng {filteredOrders.length} đơn hàng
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
          ) : (
            <>
              <div className="admin-table-card">
                <Table hover responsive className="admin-products-table mb-0">
                  <thead>
                    <tr>
                      <th>Khách hàng</th>
                      <th>Sản phẩm</th>
                      <th className="text-center">Phương thức</th>
                      <th className="text-center">Tổng tiền</th>
                      <th className="text-center">Trạng thái</th>
                      <th className="text-center" style={{ width: "120px" }}>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedOrders.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted py-4">
                          Không có đơn hàng nào.
                        </td>
                      </tr>
                    ) : (
                      paginatedOrders.map((order) => (
                        <tr key={order._id}>
                          <td data-label="Khách hàng">
                            <div className="admin-product-name">{order.info?.name}</div>
                            <div className="admin-product-meta">{order.info?.phone}</div>
                            {order.info?.address && (
                              <div className="admin-order-address">{order.info.address}</div>
                            )}
                          </td>
                          <td data-label="Sản phẩm">
                            <ul className="admin-order-items">
                              {order.items?.map((item, idx) => (
                                <li key={idx} className="admin-order-item">
                                  {item.productId?.thumbnail && (
                                    <img
                                      src={item.productId.thumbnail}
                                      alt={item.productId.name}
                                      className="admin-order-item-img"
                                    />
                                  )}
                                  <span>
                                    {item.productId?.name
                                      ? `${item.productId.name} ×${item.quantity}`
                                      : "Sản phẩm không xác định"}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </td>
                          <td data-label="Phương thức" className="text-center">
                            <span className="admin-method-badge">
                              {order.method === "cod" ? "Giao tận nơi" : "Tại cửa hàng"}
                            </span>
                          </td>
                          <td data-label="Tổng tiền" className="text-center">
                            <span className="admin-product-price">
                              {order.total.toLocaleString("vi-VN")}₫
                            </span>
                          </td>
                          <td data-label="Trạng thái" className="text-center">
                            {renderStatus(order.status)}
                          </td>
                          <td data-label="Hành động" className="text-center">
                            {order.status === "pending" ? (
                              <Button
                                variant="success"
                                size="sm"
                                className="d-inline-flex align-items-center gap-1"
                                onClick={() => handleConfirm(order._id)}
                              >
                                <FaCheck />
                                Duyệt
                              </Button>
                            ) : (
                              <span className="text-muted small">—</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>

              {filteredOrders.length > 0 && (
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
      </div>
      <Footer />
    </>
  );
}

export default AdminOrderPage;