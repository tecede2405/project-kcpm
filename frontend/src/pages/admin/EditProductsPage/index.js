import { useEffect, useState } from "react";
import { Form, Button, Spinner, Row, Col } from "react-bootstrap";
import { FaArrowLeft, FaSave, FaImage } from "react-icons/fa";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import HeaderAdmin from "../../../components/HeaderAdmin";
import Footer from "../../../components/footer";
import "../products/style.css";

function EditProductPage() {
  const API_URL = process.env.REACT_APP_API_URL;
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.from || "/admin/products";
  const token = localStorage.getItem("token");

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_URL}/admin/products/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Không thể tải sản phẩm");
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        Swal.fire({ icon: "error", title: "Lỗi", text: err.message });
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, token, API_URL]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/admin/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(product),
      });

      if (!res.ok) throw new Error("Không thể cập nhật sản phẩm");

      Swal.fire({
        icon: "success",
        title: "Thành công",
        text: "Cập nhật sản phẩm thành công",
        timer: 1500,
        showConfirmButton: false,
      });
      navigate(returnTo);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Lỗi", text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({
      ...prev,
      [name]: ["price", "stock", "discount"].includes(name) ? Number(value) : value,
    }));
  };

  return (
    <>
      <HeaderAdmin />
      <div className="admin-products-page">
        <div className="container">
          <div className="admin-products-header">
            <div>
              <h2 className="admin-products-title">Chỉnh sửa sản phẩm</h2>
              <p className="admin-products-subtitle">
                Cập nhật thông tin, giá bán, tồn kho và hình ảnh sản phẩm
              </p>
            </div>
            <Button
              variant="outline-secondary"
              className="d-inline-flex align-items-center gap-2"
              onClick={() => navigate(returnTo)}
            >
              <FaArrowLeft />
              <span>Quay lại</span>
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : product ? (
            <Form onSubmit={handleSubmit}>
              <Row className="g-4">
                <Col lg={7}>
                  <div className="admin-form-card">
                    <h5 className="admin-form-section-title">Thông tin cơ bản</h5>

                    <Form.Group className="mb-3">
                      <Form.Label>Tên sản phẩm</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={product.name || ""}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>

                    <Row className="g-3 mb-3">
                      <Col sm={6}>
                        <Form.Group>
                          <Form.Label>Thương hiệu</Form.Label>
                          <Form.Control
                            type="text"
                            name="brand"
                            value={product.brand || ""}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col sm={6}>
                        <Form.Group>
                          <Form.Label>Danh mục</Form.Label>
                          <Form.Control
                            type="text"
                            name="category"
                            value={product.category || ""}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row className="g-3 mb-3">
                      <Col sm={4}>
                        <Form.Group>
                          <Form.Label>Giá bán (VNĐ)</Form.Label>
                          <Form.Control
                            type="number"
                            name="price"
                            value={product.price ?? 0}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col sm={4}>
                        <Form.Group>
                          <Form.Label>Giảm giá (%)</Form.Label>
                          <Form.Control
                            type="number"
                            name="discount"
                            value={product.discount ?? 0}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>
                      <Col sm={4}>
                        <Form.Group>
                          <Form.Label>Tồn kho</Form.Label>
                          <Form.Control
                            type="number"
                            name="stock"
                            value={product.stock ?? 0}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mb-3">
                      <Form.Label>Trạng thái</Form.Label>
                      <Form.Select
                        name="status"
                        value={product.status || "active"}
                        onChange={handleChange}
                      >
                        <option value="active">Còn hàng</option>
                        <option value="inactive">Hết hàng</option>
                        <option value="coming">Sắp ra mắt</option>
                      </Form.Select>
                    </Form.Group>

                    <Form.Group>
                      <Form.Label>Mô tả sản phẩm</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        name="description"
                        value={product.description || ""}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </div>
                </Col>

                <Col lg={5}>
                  <div className="admin-form-card">
                    <h5 className="admin-form-section-title">Hình ảnh sản phẩm</h5>

                    <div className="admin-preview-box">
                      {product.thumbnail ? (
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          className="admin-preview-img"
                        />
                      ) : (
                        <div className="admin-preview-placeholder">
                          <FaImage size={32} className="mb-2 d-block mx-auto" />
                          <span>Xem trước ảnh đại diện</span>
                        </div>
                      )}
                    </div>

                    <Form.Group className="mb-4">
                      <Form.Label>Ảnh chính (URL)</Form.Label>
                      <Form.Control
                        type="text"
                        name="thumbnail"
                        value={product.thumbnail || ""}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>

                    <div className="admin-form-footer">
                      <Button
                        variant="outline-secondary"
                        onClick={() => navigate(returnTo)}
                      >
                        Hủy
                      </Button>
                      <Button
                        variant="primary"
                        type="submit"
                        disabled={submitting}
                        className="d-inline-flex align-items-center gap-2"
                      >
                        <FaSave />
                        <span>{submitting ? "Đang lưu..." : "Lưu thay đổi"}</span>
                      </Button>
                    </div>
                  </div>
                </Col>
              </Row>
            </Form>
          ) : (
            <div className="shop-empty-card">
              <p className="text-danger mb-3 fw-semibold">Không tìm thấy sản phẩm</p>
              <Button variant="primary" onClick={() => navigate(returnTo)}>
                Quay lại danh sách
              </Button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}

export default EditProductPage;