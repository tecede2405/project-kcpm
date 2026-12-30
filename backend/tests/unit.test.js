import test, { mock } from "node:test";
import assert from "node:assert/strict";

// Phải gán trước khi import middleware vì JWT_SECRET được đọc lúc import
process.env.JWT_SECRET = "test-secret";

const { default: jwt } = await import("jsonwebtoken");
const { default: Product } = await import("../models/products.model.js");
const { getProductById } = await import("../controllers/product.controller.js");
const { verifyToken, verifyAdmin } = await import("../middlewares/auth.middleware.js");
const { buildCacheKey, getOrSetCache, invalidateCacheByPrefix } = await import("../utils/cache.js");

const mockRes = () => ({
  statusCode: 200,
  body: undefined,
  headers: {},
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
  set(name, value) { this.headers[name] = value; return this; },
});

const mockFind = (t, result) =>
  t.mock.method(Product, "findOne", () => ({ lean: async () => result }));

const bearer = (payload) => ({
  headers: { authorization: `Bearer ${jwt.sign(payload, "test-secret")}` },
});

// ---- Product ----
test("Product: trả 200 và dữ liệu khi tìm thấy", async (t) => {
  const id = "a".repeat(24);
  const find = mockFind(t, { _id: id, name: "iPhone" });
  const res = mockRes();
  await getProductById({ params: { id } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.name, "iPhone");
  assert.deepEqual(find.mock.calls[0].arguments[0], { _id: id, deleted: false, status: "active" });
});

test("Product: trả 404 khi không tìm thấy hoặc đã xóa mềm", async (t) => {
  mockFind(t, null);
  const res = mockRes();
  await getProductById({ params: { id: "b".repeat(24) } }, res);
  assert.equal(res.statusCode, 404);
});

test("Product: trả 404 khi id sai định dạng, không query DB", async (t) => {
  const find = mockFind(t, null);
  const res = mockRes();
  await getProductById({ params: { id: "abc" } }, res);
  assert.equal(res.statusCode, 404);
  assert.equal(find.mock.callCount(), 0);
});

// ---- Auth ----
test("Auth: thiếu token trả 401", () => {
  const res = mockRes();
  const next = mock.fn();
  verifyToken({ headers: {} }, res, next);
  assert.equal(res.statusCode, 401);
  assert.equal(next.mock.callCount(), 0);
});

test("Auth: token sai trả 403", () => {
  const res = mockRes();
  verifyToken({ headers: { authorization: "Bearer sai" } }, res, mock.fn());
  assert.equal(res.statusCode, 403);
});

test("Auth: user thường không vào được route admin", () => {
  const res = mockRes();
  const next = mock.fn();
  verifyAdmin(bearer({ role: "user" }), res, next);
  assert.equal(res.statusCode, 403);
  assert.equal(next.mock.callCount(), 0);
});

test("Auth: admin được đi tiếp", () => {
  const next = mock.fn();
  verifyAdmin(bearer({ role: "admin" }), mockRes(), next);
  assert.equal(next.mock.callCount(), 1);
});

// ---- Cache ----
test("Cache: key không phụ thuộc thứ tự tham số", () => {
  assert.equal(buildCacheKey("p:", { a: 1, b: 2 }), buildCacheKey("p:", { b: 2, a: 1 }));
});

test("Cache: MISS lần đầu, HIT lần sau, MISS lại sau khi invalidate", async () => {
  const fetcher = mock.fn(async () => "data");
  const run = async () => {
    const res = mockRes();
    await getOrSetCache("t:x", 60, fetcher, res);
    return res.headers["X-Cache"];
  };
  assert.equal(await run(), "MISS");
  assert.equal(await run(), "HIT");
  invalidateCacheByPrefix("t:");
  assert.equal(await run(), "MISS");
  assert.equal(fetcher.mock.callCount(), 2);
});