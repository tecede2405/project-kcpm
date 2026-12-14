import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "antd";
import { FaMobileAlt } from "react-icons/fa";

function SmartphoneSection() {
  const API_URL = process.env.REACT_APP_API_URL;
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_URL}/products/category/smartphone`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error("Lỗi khi tải smartphone:", err));
  }, [API_URL]);

  const handleClick = (product) => {
    navigate(`/products/detail/${product._id}`, { state: { product } });
  };

  return (
    <>
     <img
        src="https://cdn2.fptshop.com.vn/unsafe/1920x0/filters:format(webp):quality(75)/H1_1440x242_5_f8901db98f.png"
        alt="Banner"
        className="product-banner-image"
      />
    <div className="products mt-3">
      <div className="section-body">
        <div className="vertical-banner-col">
          <img
            src="https://cdn2.cellphones.com.vn/insecure/rs:fill:321:795/q:100/plain/https://media-asset.cellphones.com.vn/page_configs/zaD42dvtPEn5FONi0hKkCUO3RZMzwoD2cmQsw52i.png"
            alt="Ưu đãi điện thoại 1"
            className="vertical-banner-img"
            loading="lazy"
          />
          <img
            src="https://cdn2.cellphones.com.vn/insecure/rs:fill:321:795/q:100/plain/https://media-asset.cellphones.com.vn/page_configs/SzvYWE712FlcRWzO4CrtowfWk2iLrC4Afsp1ICVX.png"
            alt="Ưu đãi điện thoại 2"
            className="vertical-banner-img"
            loading="lazy"
          />
        </div>
        <div className="product-content-col">
          <div className="section-heading">
            <span className="section-heading-icon">
              <FaMobileAlt />
            </span>
            <h2 className="section-heading-title">Điện thoại</h2>
          </div>
          <div className="product-list row g-4">
        {products.map((product) => (
          <div
            key={product._id}
            className="product-card col-5 col-sm-3 col-md-3 col-lg-3 col-xl-2 me-3 mt-3"
            onClick={() => handleClick(product)}
          >
          <Badge.Ribbon
          text={`Giảm ${product.discount}%`}
          color="#e60000"
          >
            <img
              src={product.thumbnail}
              alt={product.name}
              className="product-image"
            />
            <h3 className="product-name">{product.name}</h3>
            {/* <p className="product-discount">Giảm giá {product.discount}%</p> */}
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
        ))}
          </div>
        </div>
      </div>
    </div>
    </>
 
  );
}

export default SmartphoneSection;
