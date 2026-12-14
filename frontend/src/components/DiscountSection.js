import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ScrollToTop from "./ScrollToTop";
import { Badge } from "antd";
import { FaFire } from "react-icons/fa";

function DiscountSection({ percentage = 10 }) {
  const API_URL = process.env.REACT_APP_API_URL;
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_URL}/products/discount/${percentage}`)
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch((err) => console.error("Lỗi khi tải sản phẩm giảm giá:", err));
  }, [percentage, API_URL]);

  const handleClick = (product) => {
    navigate(`/products/detail/${product._id}`, { state: { product } });
  };

  return (
    <>
       <img
        src="https://cdn2.fptshop.com.vn/unsafe/1920x0/filters:format(webp):quality(75)/H1_1440x242_5_f8901db98f.png"
        alt="Banner"
        className="banner-image"
      />
      <div className="products mt-3 mb-3">
        <ScrollToTop />
        <div className="section-body">
          <div className="vertical-banner-col">
            <img
              src="https://cdn2.cellphones.com.vn/insecure/rs:fill:321:795/q:100/plain/https://media-asset.cellphones.com.vn/page_configs/KQFJTw5ICSlvDZhF5mg6k8KhPeIvZj5aaBZLDO3s.png"
              alt="Ưu đãi khuyến mãi 1"
              className="vertical-banner-img"
              loading="lazy"
            />
            <img
              src="https://cdn2.cellphones.com.vn/insecure/rs:fill:321:795/q:100/plain/https://media-asset.cellphones.com.vn/page_configs/6kCjIA4q04MuLrRm5ChDmVaMo8NUdoqEo9EQwKJQ.png"
              alt="Ưu đãi khuyến mãi 2"
              className="vertical-banner-img"
              loading="lazy"
            />
          </div>
          <div className="product-content-col">
            <div className="section-heading">
              <span className="section-heading-icon section-heading-icon-hot">
                <FaFire />
              </span>
              <h2 className="section-heading-title">Sản phẩm khuyến mãi hôm nay</h2>
            </div>
            <div className="product-list row g-4">
          {products.length > 0 ? (
            products.map((product) => (
              <div
                key={product._id}
                className="product-card col-5 col-sm-4 col-md-3 col-lg-3 col-xl-2 me-3 mt-5"
                onClick={() => handleClick(product)}
              >
              <Badge.Ribbon
              text={`Giảm ${product.discount}%`}
              color="#e60000">
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  className="product-image"
                />
                <h3 className="product-name">{product.name}</h3>
                <p className="product-price">
                    {(product.price * (100 - product.discount) / 100).toLocaleString("vi-VN")} VNĐ -{" "}
                    <span
                        style={{
                        textDecoration: "line-through",
                        color: "#555",
                        }}
                    >
                        {product.price.toLocaleString("vi-VN")} VNĐ
                    </span>
                </p>
                <p className="product-installment">
                  Trả góp 0% - 0đ phụ thu - 0đ trả trước - kỳ hạn đến 12 tháng
                </p>
                </Badge.Ribbon>
              </div>
            ))
          ) : (
            <p>Không có sản phẩm nào giảm giá trên {percentage}%</p>
          )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default DiscountSection;
