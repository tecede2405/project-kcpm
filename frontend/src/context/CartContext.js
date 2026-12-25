// src/context/CartContext.js
import { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef } from "react";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const API_URL = process.env.REACT_APP_API_URL;
  const [cart, setCart] = useState([]);
  const [cartLoading, setCartLoading] = useState(() => Boolean(localStorage.getItem("token")));
  const inFlightRef = useRef(null);

  const fetchCart = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setCart([]);
      setCartLoading(false);
      return;
    }

    if (inFlightRef.current) {
      return inFlightRef.current;
    }

    setCartLoading(true);
    const request = (async () => {
      try {
        const res = await fetch(`${API_URL}/users/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401 || res.status === 403) {
          setCart([]);
          return;
        }
        if (!res.ok) throw new Error("Không thể tải giỏ hàng");
        const data = await res.json();
        setCart(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Lỗi fetchCart:", err.message);
      } finally {
        setCartLoading(false);
        inFlightRef.current = null;
      }
    })();

    inFlightRef.current = request;
    return request;
  }, [API_URL]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // ✅ Tính tổng số lượng sản phẩm trong giỏ
  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }, [cart]);

  return (
    <CartContext.Provider value={{ cart, setCart, fetchCart, cartCount, cartLoading }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);