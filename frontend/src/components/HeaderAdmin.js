import logo from "../assets/image/logo.png";
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { RxAvatar } from "react-icons/rx";
import { BsFillHandbagFill } from "react-icons/bs";
import { CiSearch } from "react-icons/ci";
import { FaSignOutAlt } from "react-icons/fa";
import { AiOutlineProduct, AiOutlineDashboard } from "react-icons/ai";
import Swal from "sweetalert2";

function HeaderAdmin() {
  const [user, setUser] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    setUser(storedUser ? JSON.parse(storedUser) : null);
  }, [location.pathname]);

  useEffect(() => {
    setKeyword("");
    setShowUserMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showUserMenu]);

  const handleSearch = () => {
    if (keyword.trim()) {
      navigate(`/admin/products?name=${encodeURIComponent(keyword.trim())}`);
    }
  };

  const handleLogout = () => {
    Swal.fire({
      title: "Bạn có chắc chắn muốn đăng xuất?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Có, đăng xuất",
      cancelButtonText: "Hủy",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);

        Swal.fire({
          icon: "success",
          title: "Đăng xuất thành công",
          text: "Hẹn gặp lại bạn!",
          timer: 1800,
          showConfirmButton: false,
        });

        navigate("/login");
      }
    });
  };

  const handleLogin = () => {
    navigate("/login");
  };

  const isDashboard = location.pathname === "/admin";
  const isProducts = location.pathname.startsWith("/admin/products");
  const isOrders = location.pathname.startsWith("/admin/orders");

  return (
    <>
      <header className="header-admin">
        <div className="container page-header">
          <div className="header-left">
            <img
              src={logo}
              alt="logo"
              className="logo-page"
              onClick={() => navigate("/admin")}
            />
          </div>

          <div className="page-search">
            <input
              type="text"
              className="search-input"
              placeholder="Tìm kiếm sản phẩm..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <button
              type="button"
              className="search-submit-btn"
              onClick={handleSearch}
              aria-label="Tìm kiếm"
            >
              <CiSearch className="search-button" />
            </button>
          </div>

          <div className="header-actions">
            <div
              className={`header-nav-item ${isDashboard ? "active" : ""}`}
              onClick={() => navigate("/admin")}
            >
              <AiOutlineDashboard className="header-icon" />
              <span className="d-none d-lg-inline">Tổng quan</span>
            </div>

            <div
              className={`header-nav-item ${isProducts ? "active" : ""}`}
              onClick={() => navigate("/admin/products")}
            >
              <AiOutlineProduct className="header-icon" />
              <span className="d-none d-lg-inline">Sản phẩm</span>
            </div>

            <div
              className={`header-nav-item ${isOrders ? "active" : ""}`}
              onClick={() => navigate("/admin/orders")}
            >
              <BsFillHandbagFill className="header-icon" />
              <span className="d-none d-lg-inline">Đơn hàng</span>
            </div>

            {user ? (
              <div className="header-user-box user-dropdown-wrap" ref={userMenuRef}>
                <span
                  className="user-avatar-pill"
                  onClick={() => setShowUserMenu((prev) => !prev)}
                  role="button"
                  tabIndex={0}
                >
                  <RxAvatar size={20} />
                  <span className="d-none d-sm-inline">{user.username}</span>
                </span>

                {showUserMenu && (
                  <div className="user-dropdown-popover">
                    <div className="user-modal-menu">
                      <button
                        type="button"
                        className="user-modal-item user-modal-logout"
                        onClick={() => {
                          setShowUserMenu(false);
                          handleLogout();
                        }}
                      >
                        <span className="user-modal-item-left">
                          <FaSignOutAlt />
                          <span>Đăng xuất</span>
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="header-nav-item" onClick={handleLogin}>
                <RxAvatar className="header-icon" />
                <span className="d-none d-sm-inline">Đăng nhập</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="admin-mobile-search-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Tìm kiếm sản phẩm..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button className="btn btn-primary btn-sm" onClick={handleSearch}>
          Tìm kiếm
        </button>
      </div>
    </>
  );
}

export default HeaderAdmin;