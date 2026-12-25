// src/pages/Cart.js
import React, { useEffect } from "react";
import { Button, Spinner } from "react-bootstrap";
import { FaShoppingCart, FaTrash, FaCreditCard } from "react-icons/fa";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import "./style.css";

const Cart = () => {
  const API_URL = process.env.REACT_APP_API_URL;
  const navigate = useNavigate();
  const { cart, setCart, cartLoading } = useCart();
  const [updatingId, setUpdatingId] = React.useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  const handleRemove = async (productId) => {
    const confirm = await Swal.fire({
      title: "Xóa sản phẩm này?",
      text: "Bạn có chắc muốn xóa sản phẩm khỏi giỏ hàng không?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Có, xóa ngay!",
      cancelButtonText: "Hủy",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`${API_URL}/users/cart/${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Không thể xóa sản phẩm");

      const data = await res.json();
      setCart(data.cart || []);

      Swal.fire({
        icon: "success",
        title: "Đã xóa sản phẩm",
        text: "Sản phẩm đã được xóa khỏi giỏ hàng!",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Lỗi", text: err.message });
    }
  };

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1 || updatingId === productId) return;
    setUpdatingId(productId);
    try {
      const res = await fetch(`${API_URL}/users/cart/${productId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      if (!res.ok) throw new Error("Không thể cập nhật số lượng");
      const data = await res.json();
      setCart(data.cart || []);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Lỗi", text: err.message });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleClearCart = async () => {
    const confirm = await Swal.fire({
      title: "Xác nhận xóa giỏ hàng?",
      text: "Bạn có chắc muốn xóa toàn bộ sản phẩm khỏi giỏ hàng không?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Có, xóa tất cả!",
      cancelButtonText: "Hủy",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`${API_URL}/users/cart/clear`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Không thể xóa toàn bộ giỏ hàng");

      setCart([]);

      Swal.fire({
        icon: "success",
        title: "Đã xóa toàn bộ giỏ hàng",
        text: "Chúc quý khách mua sắm vui vẻ!",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Lỗi", text: err.message });
    }
  };

  const validItems = cart.filter((item) => item.productId);

  const handleCheckout = () => {
    if (validItems.length === 0) {
      Swal.fire({ icon: "warning", title: "Giỏ hàng trống!" });
      return;
    }
    navigate("/checkout", { state: { items: validItems, fromCart: true } });
  };

  const getDiscountedPrice = (item) => {
    const price = item.productId?.price || 0;
    const discount = item.productId?.discount || 0;
    return price * (1 - discount / 100);
  };

  const totalPrice = validItems.reduce(
    (sum, item) => sum + getDiscountedPrice(item) * (item.quantity || 1),
    0
  );

  const totalQuantity = validItems.reduce((sum, item) => sum + (item.quantity || 1), 0);

  return (
    <div className="shop-page-wrap">
      <div className="shop-page-header">
        <div>
          <h2 className="shop-page-title">
            <FaShoppingCart />
            <span>Giỏ hàng của bạn</span>
          </h2>
          <p className="shop-page-subtitle">
            {totalQuantity > 0
              ? `Bạn đang có ${totalQuantity} sản phẩm trong giỏ`
              : "Chưa có sản phẩm nào trong giỏ"}
          </p>
        </div>

        {validItems.length > 0 && (
          <Button
            variant="outline-danger"
            size="sm"
            className="d-inline-flex align-items-center gap-2"
            onClick={handleClearCart}
          >
            <FaTrash />
            <span>Xóa tất cả</span>
          </Button>
        )}
      </div>

      {cartLoading && validItems.length === 0 ? (
        <div className="shop-empty-card">
          <Spinner animation="border" variant="primary" className="mb-3" />
          <p className="text-muted mb-0">Đang tải giỏ hàng...</p>
        </div>
      ) : validItems.length === 0 ? (
        <div className="shop-empty-card">
          <div className="shop-empty-icon">
            <FaShoppingCart />
          </div>
          <h5 className="fw-bold mb-2">Giỏ hàng trống</h5>
          <p className="text-muted mb-3">Hãy chọn thêm điện thoại, laptop yêu thích vào giỏ nhé.</p>
          <Button variant="primary" onClick={() => navigate("/")}>
            Tiếp tục mua sắm
          </Button>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-col">
            {validItems.map((item) => {
              const product = item.productId;
              const unitPrice = getDiscountedPrice(item);
              const isBusy = updatingId === product._id;
              const maxStock = typeof product.stock === "number" ? product.stock : Infinity;
              const reachedMax = item.quantity >= maxStock;

              return (
                <div key={product._id} className="cart-item-card">
                  <div className="cart-item-main">
                    <div className="cart-item-thumb-wrap">
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        className="cart-item-thumb"
                      />
                    </div>
                    <div className="cart-item-info">
                      <div className="cart-item-name">{product.name}</div>
                      <div className="cart-item-unit-price">
                        Đơn giá: {unitPrice.toLocaleString("vi-VN")}₫
                        {maxStock !== Infinity && (
                          <span className="ms-2 text-muted small">(Kho: {maxStock})</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="cart-item-controls">
                    <div className="cart-qty-stepper">
                      <button
                        type="button"
                        className="cart-qty-btn"
                        disabled={isBusy}
                        title={item.quantity <= 1 ? "Giảm về 0 để xóa sản phẩm" : "Giảm số lượng"}
                        onClick={() =>
                          item.quantity <= 1
                            ? handleRemove(product._id)
                            : handleQuantityChange(product._id, item.quantity - 1)
                        }
                      >
                        −
                      </button>
                      <span className="cart-qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="cart-qty-btn"
                        disabled={isBusy || reachedMax}
                        title={reachedMax ? `Tối đa ${maxStock} sản phẩm trong kho` : "Tăng số lượng"}
                        onClick={() => handleQuantityChange(product._id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div className="cart-item-subtotal">
                      {(unitPrice * item.quantity).toLocaleString("vi-VN")}₫
                    </div>

                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleRemove(product._id)}
                      aria-label="Xóa sản phẩm"
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary-card">
            <h5 className="cart-summary-title">Tóm tắt đơn hàng</h5>
            <div className="cart-summary-row">
              <span>Số lượng sản phẩm</span>
              <span className="fw-semibold">{totalQuantity}</span>
            </div>
            <div className="cart-summary-row">
              <span>Phí giao hàng</span>
              <span className="text-success fw-semibold">Miễn phí</span>
            </div>
            <div className="cart-summary-total">
              <span>Tổng cộng</span>
              <span className="text-danger">{totalPrice.toLocaleString("vi-VN")}₫</span>
            </div>
            <Button
              variant="primary"
              className="cart-checkout-btn d-inline-flex align-items-center justify-content-center gap-2"
              onClick={handleCheckout}
            >
              <FaCreditCard />
              <span>Tiến hành thanh toán</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;