import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import logo from "../../assets/image/logo.png";
import Header from "../../components/header";
import Footer from "../../components/footer";
import "../login/style.css";

function Register() {
  const API_URL = process.env.REACT_APP_API_URL;
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (password !== confirmPassword) {
      Swal.fire({
        icon: "warning",
        title: "Mật khẩu không khớp!",
        text: "Vui lòng kiểm tra lại mật khẩu.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        Swal.fire({
          icon: "success",
          title: "Đăng ký thành công!",
          text: "Hãy đăng nhập tài khoản để mua hàng nhé!",
          showConfirmButton: false,
          timer: 1500,
        });

        setTimeout(() => navigate("/login"), 1500);
      } else {
        Swal.fire({
          icon: "error",
          title: "Đăng ký thất bại",
          text: data.message || "Email đã tồn tại hoặc dữ liệu không hợp lệ",
        });
      }
    } catch (err) {
      console.error("Lỗi:", err);
      Swal.fire({
        icon: "error",
        title: "Lỗi máy chủ",
        text: "Không thể kết nối đến server!",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Header />
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo-wrap">
            <img
              src={logo}
              alt="logo"
              className="auth-logo"
              onClick={() => navigate("/")}
            />
          </div>
          <h2 className="auth-title">Đăng ký tài khoản</h2>
          <p className="auth-subtitle">Tạo tài khoản mới để mua sắm nhanh chóng</p>

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label className="auth-label">Họ và tên</label>
              <div className="auth-input-wrap">
                <FaUser className="auth-input-icon" />
                <input
                  type="text"
                  className="auth-input"
                  placeholder="Nhập họ và tên..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Email</label>
              <div className="auth-input-wrap">
                <FaEnvelope className="auth-input-icon" />
                <input
                  type="email"
                  className="auth-input"
                  placeholder="example@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Mật khẩu</label>
              <div className="auth-input-wrap">
                <FaLock className="auth-input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="auth-input"
                  placeholder="Nhập mật khẩu..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Hiện/ẩn mật khẩu"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Xác nhận mật khẩu</label>
              <div className="auth-input-wrap">
                <FaLock className="auth-input-icon" />
                <input
                  type={showConfirm ? "text" : "password"}
                  className="auth-input"
                  placeholder="Nhập lại mật khẩu..."
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label="Hiện/ẩn mật khẩu xác nhận"
                >
                  {showConfirm ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={submitting}
            >
              {submitting ? "Đang tạo tài khoản..." : "Đăng ký"}
            </button>
          </form>

          <p className="auth-footer-text">
            Đã có tài khoản?{" "}
            <span className="auth-link" onClick={() => navigate("/login")}>
              Đăng nhập ngay
            </span>
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default Register;
