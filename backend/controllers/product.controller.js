import mongoose from 'mongoose';
import Product from '../models/products.model.js';
import {
  CACHE_PREFIXES,
  buildCacheKey,
  getOrSetCache,
  setPublicCacheHeaders,
} from '../utils/cache.js';

const PRODUCT_CACHE_TTL = 60;
const SEARCH_CACHE_TTL = 30;

// [GET] /api/products Lấy tất cả sản phẩm
export const index = async (req, res) => {
  const find = {
    deleted: false,
    status: "active"
  };
  try {
    const key = buildCacheKey(CACHE_PREFIXES.PRODUCTS, { endpoint: "all" });
    const products = await getOrSetCache(
      key,
      PRODUCT_CACHE_TTL,
      () => Product.find(find).lean(),
      res
    );
    setPublicCacheHeaders(res, PRODUCT_CACHE_TTL);
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách sản phẩm", error });
  }
};

// [GET] /api/products?category=category&brand=brand Lấy sản phẩm theo bộ lọc
export const getFilteredProducts = async (req, res) => {
  try {
    const { category, brand, status } = req.query;

    const filter = { 
      deleted: false,
      status: "active" 
    };

    if (category) filter.category = category;
    if (brand) filter.brand = new RegExp(brand, "i");
    if (status) filter.status = status;

    const key = buildCacheKey(CACHE_PREFIXES.PRODUCTS, {
      endpoint: "filter",
      category: category || "",
      brand: brand ? brand.toLowerCase() : "",
      status: status || "active",
    });

    const products = await getOrSetCache(
      key,
      PRODUCT_CACHE_TTL,
      () => Product.find(filter).lean(),
      res
    );

    setPublicCacheHeaders(res, PRODUCT_CACHE_TTL);
    res.status(200).json({
      success: true,
      total: products.length,
      products,
    });
  } catch (error) {
    console.error("Lỗi lọc sản phẩm:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

//[GET] // GET /api/search?name=name lấy sản phẩm theo tên
export const searchByName = async (req, res) => {
  try {
    const { name } = req.query;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Thiếu tên sản phẩm để tìm kiếm",
      });
    }

    const key = buildCacheKey(CACHE_PREFIXES.PRODUCTS, {
      endpoint: "search",
      name: name.trim().toLowerCase(),
    });

    const products = await getOrSetCache(
      key,
      SEARCH_CACHE_TTL,
      () =>
        Product.find({
          name: { $regex: name, $options: "i" },
          deleted: false,
          status: "active"
        }).lean(),
      res
    );

    setPublicCacheHeaders(res, SEARCH_CACHE_TTL);
    res.status(200).json({
      success: true,
      total: products.length,
      products,
    });
  } catch (error) {
    console.error("Lỗi khi tìm kiếm sản phẩm:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi tìm kiếm sản phẩm",
    });
  }
};

// [GET] /api/products/category/:category
export const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const key = buildCacheKey(CACHE_PREFIXES.PRODUCTS, {
      endpoint: "category",
      category,
    });

    const products = await getOrSetCache(
      key,
      PRODUCT_CACHE_TTL,
      () =>
        Product.find({ category, deleted: false, status: "active" })
          .limit(20) //lấy 20 sản phẩm
          .lean(),
      res
    );

    if (!products || products.length === 0) {
      return res.status(404).json({ message: "Không có sản phẩm nào thuộc danh mục này" });
    }

    setPublicCacheHeaders(res, PRODUCT_CACHE_TTL);
    res.status(200).json(products);
  } catch (error) {
    console.error("Lỗi khi lấy sản phẩm theo category:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// [GET] /api/products/discount/:percentage
export const getProductsByDiscount = async (req, res) => {
  try {
    const percentage = Number(req.params.percentage) || 10;
    const key = buildCacheKey(CACHE_PREFIXES.PRODUCTS, {
      endpoint: "discount",
      percentage,
    });

    const products = await getOrSetCache(
      key,
      PRODUCT_CACHE_TTL,
      () =>
        Product.find({
          discount: { $gt: percentage },
          deleted: false,
          status: "active"
        })
          .limit(10)
          .lean(),
      res
    );

    setPublicCacheHeaders(res, PRODUCT_CACHE_TTL);
    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách sản phẩm giảm giá",
      error: error.message,
    });
  }
};
// [GET] /api/products/:id Lấy chi tiết sản phẩm
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const key = buildCacheKey(CACHE_PREFIXES.PRODUCTS, { endpoint: "detail", id });
    const product = await getOrSetCache(
      key,
      PRODUCT_CACHE_TTL,
      () => Product.findOne({ _id: id, deleted: false, status: "active" }).lean(),
      res
    );

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    setPublicCacheHeaders(res, PRODUCT_CACHE_TTL);
    res.status(200).json(product);
  } catch (error) {
    console.error("Lỗi khi lấy chi tiết sản phẩm:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};