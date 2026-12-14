import { useEffect, useState } from "react";
import { Table, Button, Spinner, Badge } from "react-bootstrap";
import { Pagination } from "antd";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import HeaderAdmin from "../../../components/HeaderAdmin";
import Footer from "../../../components/footer";
import "./style.css";

function AdminProductPage() {
  const API_URL = process.env.REACT_APP_API_URL;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const limit = 8;

  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const location = useLocation();
  const { page: pageParam } = useParams();

  // ✅ Lấy từ khóa tìm kiếm và số trang từ URL
  const queryParams = new URLSearchParams(location.search);
  const keyword = queryParams.get("name") || "";
  const page = Math.max(Number(pageParam || queryParams.get("page") || 1), 1);

  const goToPage = (targetPage) => {
    const search = keyword ? `?name=${encodeURIComponent(keyword)}` : "";
    navigate(`/admin/products/page/${targetPage}${search}`);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(
          `${API_URL}/admin/products?page=${page}&limit=${limit}&name=${encodeURIComponent(keyword)}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || "Không thể tải sản phẩm");
        }

        const data = await res.json();
        setProducts(data.products || []);
        setTotal(data.total || 0);
      } catch (err) {
        Swal.fire({ icon: "error", title: "Lỗi", text: err.message });
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchProducts();
  }, [token, page, API_URL, keyword]);

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Xóa sản phẩm?",
      text: "Bạn có chắc muốn xóa sản phẩm này?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`${API_URL}/admin/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Không thể xóa sản phẩm");

      setProducts((prev) => prev.filter((p) => p._id !== id));
      setTotal((prevTotal) => prevTotal - 1);

      if (products.length === 1 && page > 1) {
        goToPage(page - 1);
      } else {
        setLoading(true);
      }

      Swal.fire({
        icon: "success",
        title: "Đã xóa sản phẩm",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Lỗi", text: err.message });
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    const confirm = await Swal.fire({
      title: "Thay đổi trạng thái?",
      text: `Bạn có chắc muốn chuyển sang trạng thái "${newStatus === "active" ? "Còn hàng" : "Hết hàng"}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Xác nhận",
      cancelButtonText: "Hủy",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`${API_URL}/admin/products/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Không thể cập nhật trạng thái");

      const updated = await res.json();
      setProducts((prev) => prev.map((p) => (p._id === id ? updated : p)));

      Swal.fire({
        icon: "success",
        title: "Thành công",
        text: "Đã cập nhật trạng thái",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Lỗi", text: err.message });
    }
  };

  const renderStatusBadge = (status, id) => {
    let color = "secondary";
    let label = "Đang cập nhật";

    if (status === "active") {
      color = "success";
      label = "Còn hàng";
    } else if (status === "inactive") {
      color = "danger";
      label = "Hết hàng";
    } else if (status === "coming") {
      color = "warning";
      label = "Sắp ra mắt";
    }

    return (
      <Badge
        bg={color}
        style={{ cursor: "pointer" }}
        onClick={() => handleToggleStatus(id, status)}
      >
        {label}
      </Badge>
    );
  };

  const renderPagination = () => {
    if (total === 0) return null;

    return (
      <div className="admin-pagination-wrap">
        <Pagination
          current={page}
          total={total}
          pageSize={limit}
          showSizeChanger={false}
          showTotal={(t, range) => `${range[0]}–${range[1]} / ${t} sản phẩm`}
          onChange={(pageNumber) => {
            setLoading(true);
            goToPage(pageNumber);
          }}
        />
      </div>
    );
  };

  return (
    <>
      <HeaderAdmin />
      <div className="admin-products-page">
        <div className="container">
          <div className="admin-products-header">
            <div>
              <h2 className="admin-products-title">Quản lý sản phẩm</h2>
              <p className="admin-products-subtitle">
                {keyword
                  ? `Kết quả tìm kiếm cho "${keyword}" (${total} sản phẩm)`
                  : `Tổng cộng ${total} sản phẩm trong hệ thống`}
              </p>
            </div>
            <div className="admin-products-actions">
              {keyword && (
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => navigate("/admin/products")}
                >
                  Xóa lọc
                </Button>
              )}
              <Button
                variant="primary"
                className="admin-add-btn"
                onClick={() => navigate("/admin/products/create")}
              >
                <FaPlus className="me-2" />
                Thêm sản phẩm mới
              </Button>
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
                      <th style={{ width: "90px" }} className="text-center">Ảnh</th>
                      <th>Sản phẩm</th>
                      <th className="text-center">Giá bán</th>
                      <th className="text-center">Tồn kho</th>
                      <th className="text-center">Trạng thái</th>
                      <th className="text-center" style={{ width: "160px" }}>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted py-4">
                          Không tìm thấy sản phẩm nào.
                        </td>
                      </tr>
                    ) : (
                      products.map((item) => (
                        <tr key={item._id}>
                          <td data-label="Ảnh" className="text-center">
                            <div className="admin-product-thumb-wrap">
                              <img
                                src={item.thumbnail}
                                alt={item.name}
                                className="admin-product-thumb"
                              />
                            </div>
                          </td>
                          <td data-label="Sản phẩm">
                            <div className="admin-product-name">{item.name}</div>
                            <div className="admin-product-meta">
                              {item.brand} · {item.category}
                            </div>
                          </td>
                          <td data-label="Giá bán" className="text-center">
                            <span className="admin-product-price">
                              {item.price.toLocaleString("vi-VN")}₫
                            </span>
                            {item.discount > 0 && (
                              <span className="admin-product-discount">-{item.discount}%</span>
                            )}
                          </td>
                          <td data-label="Tồn kho" className="text-center fw-semibold text-secondary">
                            {item.stock ?? "—"}
                          </td>
                          <td data-label="Trạng thái" className="text-center">
                            {renderStatusBadge(item.status, item._id)}
                          </td>
                          <td data-label="Hành động" className="text-center">
                            <div className="admin-row-actions">
                              <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={() =>
                                  navigate(`/admin/products/edit/${item._id}`, {
                                    state: { from: `${location.pathname}${location.search}` },
                                  })
                                }
                              >
                                <FaEdit className="me-1" />
                                Sửa
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDelete(item._id)}
                              >
                                <FaTrash className="me-1" />
                                Xóa
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>

              {renderPagination()}
            </>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}

export default AdminProductPage;