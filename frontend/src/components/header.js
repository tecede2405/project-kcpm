import { FaCartArrowDown, FaBars, FaCartPlus, FaPhone, FaTimes, FaSignOutAlt } from "react-icons/fa";
import { RxAvatar } from "react-icons/rx";
import { CiSearch, CiClock1, CiDeliveryTruck } from "react-icons/ci";
import { RiDiscountPercentLine } from "react-icons/ri";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import Swal from "sweetalert2";
import logo from "../assets/image/logo.png";
import { useCart } from "../context/CartContext";
import Marquee from "react-fast-marquee";

function Header({ onToggleSidebar, sidebarVisible = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [keyword, setKeyword] = useState("");
  const [user, setUser] = useState(null);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const mobileInputRef = useRef(null);
  const userMenuRef = useRef(null);
  const prevUserIdRef = useRef(null);
  const { cartCount, fetchCart, setCart } = useCart();

  // Đồng bộ user từ localStorage khi đổi route (vd sau khi login)
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    setUser(parsedUser);
  }, [location.pathname]);

  // Chỉ fetch lại giỏ hàng khi user vừa đăng nhập (tránh gọi trùng với CartContext khi reload)
  useEffect(() => {
    const currentUserId = user?._id || user?.id || null;
    if (currentUserId && prevUserIdRef.current !== currentUserId) {
      if (prevUserIdRef.current !== null) {
        fetchCart();
      }
      prevUserIdRef.current = currentUserId;
    } else if (!currentUserId) {
      prevUserIdRef.current = null;
      setCart([]);
    }
  }, [user, fetchCart, setCart]);

  const handleClickHome = () => {
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleClickCart = () => {
    if (!user) {
      Swal.fire({
        title: "Bạn cần đăng nhập để thực hiện thao tác này",
        icon: "info",
        showCancelButton: true,
        confirmButtonText: "Đăng nhập",
        cancelButtonText: "Hủy",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/login");
        }
      });
    } else {
      navigate("/cart");
    }
  };

  const handleClickHistory = () => {
    if (!user) {
      Swal.fire({
        title: "Bạn cần đăng nhập để xem lịch sử đặt hàng",
        icon: "info",
        showCancelButton: true,
        confirmButtonText: "Đăng nhập",
        cancelButtonText: "Hủy",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/login");
        }
      });
    } else {
      navigate("/order-history");
    }
  };

  const handleSearch = () => {
    if (keyword.trim() !== "") {
      navigate(`/search-name?name=${encodeURIComponent(keyword.trim())}`);
      setShowMobileSearch(false);
    }
  };

  // Focus input khi mở search overlay trên mobile
  useEffect(() => {
    if (showMobileSearch && mobileInputRef.current) {
      mobileInputRef.current.focus();
    }
  }, [showMobileSearch]);

  // Đóng dropdown user khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserModal(false);
      }
    };
    if (showUserModal) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showUserModal]);

  // Reset ô tìm kiếm khi đổi trang
  useEffect(() => {
    setKeyword("");
    setShowMobileSearch(false);
    setShowUserModal(false);
  }, [location.pathname]);

  const handleLogout = () => {
    Swal.fire({
      title: "Bạn có chắc chắn muốn đăng xuất?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Có, đăng xuất",
      cancelButtonText: "Hủy",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setUser(null);
        setCart([]);

        Swal.fire({
          icon: "success",
          title: "Đăng xuất thành công",
          text: "Shop hẹn gặp lại bạn nhé!",
          timer: 2000,
          showConfirmButton: false,
        });

        navigate("/login");
      }
    });
  };

  const handleLogin = () => navigate("/login");

  return (
    <>
      <header className="header">
        <div className="container page-header">
          <div className="header-left">
            <button
              className="btn-menu-toggle d-md-none"
              onClick={onToggleSidebar}
              aria-label={sidebarVisible ? "Đóng danh mục" : "Mở danh mục"}
            >
              {sidebarVisible ? <FaTimes size={20} /> : <FaBars size={20} />}
            </button>

            <img
              src={logo}
              alt="logo"
              className="logo-page"
              onClick={handleClickHome}
            />
          </div>

          <div className="page-search">
            <input
              type="text"
              className="search-input"
              placeholder="Bạn muốn tìm điện thoại, laptop..."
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
            <button
              type="button"
              className="btn-mobile-search d-md-none"
              onClick={() => setShowMobileSearch(true)}
              aria-label="Mở tìm kiếm"
            >
              <CiSearch size={22} />
            </button>

            <div
              className={`header-nav-item page-cart d-none d-md-flex ${location.pathname === "/cart" ? "active" : ""}`}
              onClick={handleClickCart}
            >
              <div className="cart-icon-wrap">
                <FaCartArrowDown className="header-icon" />
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </div>
              <span className="cart-title d-none d-lg-inline">Giỏ hàng</span>
            </div>

            <div
              className={`header-nav-item page-contact d-none d-md-flex ${location.pathname === "/order-history" ? "active" : ""}`}
              onClick={handleClickHistory}
            >
              <CiClock1 className="header-icon" />
              <span className="contact-title d-none d-lg-inline">Lịch sử</span>
            </div>

            {user ? (
              <div className="header-user-box user-dropdown-wrap" ref={userMenuRef}>
                <span
                  className="user-avatar-pill"
                  onClick={() => setShowUserModal((prev) => !prev)}
                  role="button"
                  tabIndex={0}
                >
                  <RxAvatar size={22} />
                  <span>{user.username}</span>
                </span>

                {showUserModal && (
                  <div className="user-dropdown-popover">
                    <div className="user-modal-menu">
                      <button
                        type="button"
                        className="user-modal-item"
                        onClick={() => {
                          setShowUserModal(false);
                          handleClickCart();
                        }}
                      >
                        <span className="user-modal-item-left">
                          <FaCartArrowDown className="text-primary" />
                          <span>Giỏ hàng</span>
                        </span>
                        {cartCount > 0 && <span className="user-modal-badge">{cartCount}</span>}
                      </button>

                      <button
                        type="button"
                        className="user-modal-item"
                        onClick={() => {
                          setShowUserModal(false);
                          handleClickHistory();
                        }}
                      >
                        <span className="user-modal-item-left">
                          <CiClock1 size={18} className="text-primary" />
                          <span>Lịch sử đặt hàng</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        className="user-modal-item user-modal-logout"
                        onClick={() => {
                          setShowUserModal(false);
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
              <div className="header-nav-item page-login" onClick={handleLogin}>
                <RxAvatar className="header-icon" />
                <span className="login-title d-none d-sm-inline">Đăng nhập</span>
              </div>
            )}
          </div>
        </div>

        {/* Ô tìm kiếm trượt đè lên header trên mobile */}
        {showMobileSearch && (
          <div className="mobile-search-overlay d-md-none">
            <div className="mobile-search-box">
              <CiSearch className="mobile-search-icon" />
              <input
                ref={mobileInputRef}
                type="text"
                className="mobile-search-input"
                placeholder="Tìm điện thoại, laptop..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <button
                type="button"
                className="mobile-search-go"
                onClick={handleSearch}
              >
                Tìm
              </button>
              <button
                type="button"
                className="mobile-search-close"
                onClick={() => setShowMobileSearch(false)}
                aria-label="Đóng tìm kiếm"
              >
                <FaTimes size={16} />
              </button>
            </div>
          </div>
        )}

        <div className="header-marquee-bar">
          <div className="container">
            <Marquee gradient={false} speed={45}>
              <span className="text-marquee me-4">
                <FaCartPlus className="me-1" /> Chào mừng bạn đến với UTH Mobile Shop!
              </span>
              <span className="text-marquee me-5">
                <CiDeliveryTruck className="me-1" /> Miễn phí giao hàng toàn quốc –{" "}
                <RiDiscountPercentLine className="mx-1" /> Giảm giá lên đến 15% –{" "}
                <FaPhone className="mx-1" /> Hỗ trợ 24/7!
              </span>
            </Marquee>
          </div>
        </div>
      </header>
    </>
  );
}

export default Header;
