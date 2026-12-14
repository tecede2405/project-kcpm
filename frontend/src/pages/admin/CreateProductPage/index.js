import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
import { FaArrowLeft, FaSave, FaImage } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import HeaderAdmin from "../../../components/HeaderAdmin";
import Footer from "../../../components/footer";
import "../products/style.css";

function CreateProductPage() {
  const API_URL = process.env.REACT_APP_API_URL;
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    price: "",
    brand: "",
    category: "",
    stock: "",
    thumbnail: "",
    description: "",
    status: "active",
    discount: 0,
    discountPercentage: 0,
    imagesText: "",
    specs: {
      screen: "",
      chip: "",
      ram: "",
      storage: "",
      battery: "",
      camera: "",
      weight: "",
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("specs.")) {
      const key = name.split(".")[1];
      setForm((prev) => ({
        ...prev,
        specs: { ...prev.specs, [key]: value },
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: ["price", "stock", "discount", "discountPercentage"].includes(name)
          ? Number(value)
          : value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const payload = {
      ...form,
      images: form.imagesText
        .split("\n")
        .map((url) => url.trim())
        .filter((url) => url !== ""),
    };
    delete payload.imagesText;

    try {
      const res = await fetch(`${API_URL}/admin/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Không thể tạo sản phẩm");
      }

      Swal.fire({
        icon: "success",
        title: "Đã thêm sản phẩm",
        timer: 1500,
        showConfirmButton: false,
      });
      navigate("/admin/products");
    } catch (err) {
      Swal.fire({ icon: "error", title: "Lỗi", text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const specLabels = {
    screen: "Màn hình",
    chip: "Chip xử lý",
    ram: "RAM",
    storage: "Bộ nhớ trong",
    battery: "Pin",
    camera: "Camera",
    weight: "Trọng lượng",
  };

  return (
    <>
      <HeaderAdmin />
      <div className="admin-products-page">
        <div className="container">
          <div className="admin-products-header">
            <div>
              <h2 className="admin-products-title">Thêm sản phẩm mới</h2>
              <p className="admin-products-subtitle">
                Điền đầy đủ thông tin sản phẩm, hình ảnh và thông số kỹ thuật
              </p>
            </div>
            <Button
              variant="outline-secondary"
              className="d-inline-flex align-items-center gap-2"
              onClick={() => navigate("/admin/products")}
            >
              <FaArrowLeft />
              <span>Quay lại</span>
            </Button>
          </div>

          <Form onSubmit={handleSubmit}>
            <Row className="g-4">
              <Col lg={7}>
                <div className="admin-form-card">
                  <h5 className="admin-form-section-title">Thông tin cơ bản</h5>

                  <Form.Group className="mb-3">
                    <Form.Label>Tên sản phẩm</Form.Label>
                    <Form.Control
                      name="name"
                      placeholder="VD: iPhone 16 Pro Max 256GB"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Row className="g-3 mb-3">
                    <Col sm={6}>
                      <Form.Group>
                        <Form.Label>Thương hiệu</Form.Label>
                        <Form.Control
                          name="brand"
                          placeholder="VD: Apple, Samsung, Asus..."
                          value={form.brand}
                          onChange={handleChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col sm={6}>
                      <Form.Group>
                        <Form.Label>Danh mục</Form.Label>
                        <Form.Control
                          name="category"
                          placeholder="smartphone, laptop, tablet..."
                          value={form.category}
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
                          value={form.price}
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
                          value={form.discount}
                          onChange={handleChange}
                        />
                      </Form.Group>
                    </Col>
                    <Col sm={4}>
                      <Form.Group>
                        <Form.Label>Số lượng kho</Form.Label>
                        <Form.Control
                          type="number"
                          name="stock"
                          value={form.stock}
                          onChange={handleChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>Trạng thái</Form.Label>
                    <Form.Select name="status" value={form.status} onChange={handleChange}>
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
                      placeholder="Mô tả nổi bật về sản phẩm..."
                      value={form.description}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </div>

                <div className="admin-form-card">
                  <h5 className="admin-form-section-title">Thông số kỹ thuật</h5>
                  <Row className="g-3">
                    {Object.entries(specLabels).map(([key, label]) => (
                      <Col sm={6} key={key}>
                        <Form.Group>
                          <Form.Label>{label}</Form.Label>
                          <Form.Control
                            name={`specs.${key}`}
                            value={form.specs[key]}
                            onChange={handleChange}
                          />
                        </Form.Group>
                      </Col>
                    ))}
                  </Row>
                </div>
              </Col>

              <Col lg={5}>
                <div className="admin-form-card">
                  <h5 className="admin-form-section-title">Hình ảnh sản phẩm</h5>

                  <div className="admin-preview-box">
                    {form.thumbnail ? (
                      <img
                        src={form.thumbnail}
                        alt="Xem trước"
                        className="admin-preview-img"
                      />
                    ) : (
                      <div className="admin-preview-placeholder">
                        <FaImage size={32} className="mb-2 d-block mx-auto" />
                        <span>Xem trước ảnh đại diện</span>
                      </div>
                    )}
                  </div>

                  <Form.Group className="mb-3">
                    <Form.Label>Ảnh đại diện (URL)</Form.Label>
                    <Form.Control
                      name="thumbnail"
                      placeholder="https://..."
                      value={form.thumbnail}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Ảnh phụ (mỗi dòng 1 URL)</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={5}
                      name="imagesText"
                      placeholder="https://...&#10;https://..."
                      value={form.imagesText}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  <div className="admin-form-footer">
                    <Button
                      variant="outline-secondary"
                      onClick={() => navigate("/admin/products")}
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
                      <span>{submitting ? "Đang lưu..." : "Lưu sản phẩm"}</span>
                    </Button>
                  </div>
                </div>
              </Col>
            </Row>
          </Form>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default CreateProductPage;