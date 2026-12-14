import Product from "../models/products.model.js";
import Order from "../models/order.model.js";
import {
  CACHE_PREFIXES,
  buildCacheKey,
  getOrSetCache,
  invalidateCacheByPrefix,
} from "../utils/cache.js";

const DASHBOARD_CACHE_TTL = 120;

// Lấy danh sách sản phẩm (có tìm kiếm + phân trang + lọc trạng thái)
export const getAllProducts = async (req, res) => {
  try {
    const { name = "", page = 1, limit = 5, status } = req.query;

    const pageNum = Math.max(Number(page), 1);      // đảm bảo page >= 1
    const limitNum = Math.max(Number(limit), 1);    // đảm bảo limit >= 1

    const query = {
      deleted: false,
      ...(name && { name: { $regex: name, $options: "i" } }),
      ...(status && { status }),
    };

    const [total, products] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query)
        .sort({ createdAt: 1, _id: 1 })  // ✅ đảm bảo thứ tự ổn định
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    res.json({ products, total });
  } catch (error) {
    console.error("Lỗi khi lấy danh sách sản phẩm:", error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách sản phẩm", error: error.message });
  }
};

//Lấy sản phẩm theo ID
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, deleted: false }).lean();
    if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy sản phẩm" });
  }
};

//Thêm sản phẩm
export const createProduct = async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    await newProduct.save();
    invalidateCacheByPrefix(CACHE_PREFIXES.PRODUCTS);
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(400).json({ message: "Lỗi khi tạo sản phẩm", error: error.message });
  }
};

// Cập nhật sản phẩm
export const updateProduct = async (req, res) => {
  try {
    const updated = await Product.findOneAndUpdate(
      { _id: req.params.id, deleted: false },
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    invalidateCacheByPrefix(CACHE_PREFIXES.PRODUCTS);
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: "Lỗi khi cập nhật sản phẩm", error: error.message });
  }
};

// Xóa mềm sản phẩm
export const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndUpdate(
      req.params.id,
      { deleted: true },
      { new: true }
    );
    if (!deleted) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    invalidateCacheByPrefix(CACHE_PREFIXES.PRODUCTS);
    res.json({ message: "Đã xóa sản phẩm thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xóa sản phẩm", error: error.message });
  }
};

// Cập nhật trạng thái sản phẩm
export const changeProductStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Product.findOneAndUpdate(
      { _id: req.params.id, deleted: false },
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    invalidateCacheByPrefix(CACHE_PREFIXES.PRODUCTS);
    res.json(updated); // trả về sản phẩm mới để cập nhật UI
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi cập nhật trạng thái", error: error.message });
  }
};


export const getDashboardStats = async (req, res) => {
  try {
    const key = buildCacheKey(CACHE_PREFIXES.DASHBOARD, { type: "stats" });

    const stats = await getOrSetCache(
      key,
      DASHBOARD_CACHE_TTL,
      async () => {
        const [revenueByMonthRaw, statusCountsRaw, topProductsRaw] = await Promise.all([
          // Doanh thu theo tháng (chỉ tính đơn đã duyệt hoặc hoàn tất)
          Order.aggregate([
            { $match: { status: { $in: ["confirmed", "completed"] } } },
            {
              $group: {
                _id: {
                  $dateToString: { format: "%m/%Y", date: "$createdAt" }, // ví dụ: "11/2025"
                },
                total: { $sum: "$total" },
              },
            },
            { $sort: { _id: 1 } },
          ]),
          // Trạng thái đơn hàng (gom thành 1 query thay vì 4 countDocuments tuần tự)
          Order.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } },
          ]),
          // Top sản phẩm bán chạy (dùng $lookup thay cho N+1 findById)
          Order.aggregate([
            { $match: { status: { $in: ["confirmed", "completed"] } } },
            { $unwind: "$items" },
            {
              $group: {
                _id: "$items.productId",
                sold: { $sum: "$items.quantity" },
              },
            },
            { $sort: { sold: -1 } },
            { $limit: 5 },
            {
              $lookup: {
                from: "products",
                localField: "_id",
                foreignField: "_id",
                as: "product",
              },
            },
            {
              $project: {
                _id: 0,
                name: { $ifNull: [{ $arrayElemAt: ["$product.name", 0] }, "Không xác định"] },
                sold: 1,
              },
            },
          ]),
        ]);

        const revenueByMonth = revenueByMonthRaw.map((item) => ({
          month: item._id,
          total: item.total,
        }));

        const orderStatus = {
          pending: 0,
          confirmed: 0,
          completed: 0,
          cancelled: 0,
        };
        for (const row of statusCountsRaw) {
          if (row._id in orderStatus) {
            orderStatus[row._id] = row.count;
          }
        }

        return { revenueByMonth, orderStatus, topProducts: topProductsRaw };
      },
      res
    );

    // Trả về dữ liệu tổng hợp
    res.json(stats);
  } catch (error) {
    console.error("Lỗi khi lấy dữ liệu dashboard:", error);
    res.status(500).json({
      message: "Lỗi khi lấy dữ liệu dashboard",
      error: error.message,
    });
  }
};
