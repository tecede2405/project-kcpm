import mongoose from "mongoose";
import mysql from "mysql2/promise";

// =========================
// MongoDB Atlas
// =========================
await mongoose.connect(
  "mongodb+srv://ptoan5950_db_user:Ald5AhI0duPA0LjO@cluster0.84dkyp6.mongodb.net/mobile-shop"
);

console.log("✅ MongoDB Connected");

// =========================
// MySQL
// =========================
const db = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "mobile_shop",
});

console.log("✅ MySQL Connected");

// =========================
// Collections
// =========================
const usersCollection = mongoose.connection.db.collection("users");
const productsCollection = mongoose.connection.db.collection("products");
const ordersCollection = mongoose.connection.db.collection("orders");

// =========================
// Maps
// =========================
const userMap = {};
const productMap = {};
const cartMap = {};

try {
  // =====================================================
  // USERS
  // =====================================================
  console.log("Migrating users...");

  const users = await usersCollection.find({}).toArray();

  for (const user of users) {
    const [result] = await db.execute(
      `
      INSERT INTO users
      (
        mongo_id,
        username,
        email,
        password,
        role
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        user._id.toString(),
        user.username,
        user.email,
        user.password,
        user.role || "user",
      ]
    );

    userMap[user._id.toString()] = result.insertId;
  }

  console.log(`✅ Users: ${users.length}`);

  // =====================================================
  // PRODUCTS
  // =====================================================
  console.log("Migrating products...");

  const products = await productsCollection.find({}).toArray();

  for (const product of products) {
    const [result] = await db.execute(
      `
      INSERT INTO products
      (
        mongo_id,
        name,
        brand,
        category,
        price,
        discount,
        stock,
        thumbnail,
        screen,
        chip,
        ram,
        storage,
        battery,
        camera,
        weight,
        description,
        status,
        deleted,
        created_at,
        updated_at
      )
      VALUES
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        product._id.toString(),
        product.name,
        product.brand,
        product.category,
        product.price,
        product.discount || 0,
        product.stock || 0,
        product.thumbnail,

        product.specs?.screen || null,
        product.specs?.chip || null,
        product.specs?.ram || null,
        product.specs?.storage || null,
        product.specs?.battery || null,
        product.specs?.camera || null,
        product.specs?.weight || null,

        product.description || null,
        product.status || "active",
        product.deleted || false,

        product.createdAt || null,
        product.updatedAt || null,
      ]
    );

    const mysqlProductId = result.insertId;

    productMap[product._id.toString()] = mysqlProductId;

    // product_images
    if (product.images?.length) {
      for (const image of product.images) {
        await db.execute(
          `
          INSERT INTO product_images
          (
            product_id,
            image_url
          )
          VALUES (?, ?)
          `,
          [mysqlProductId, image]
        );
      }
    }
  }

  console.log(`✅ Products: ${products.length}`);

  // =====================================================
  // CARTS
  // =====================================================
  console.log("Migrating carts...");

  for (const user of users) {
    const mysqlUserId = userMap[user._id.toString()];

    const [cartResult] = await db.execute(
      `
      INSERT INTO carts (user_id)
      VALUES (?)
      `,
      [mysqlUserId]
    );

    const cartId = cartResult.insertId;

    cartMap[user._id.toString()] = cartId;

    if (user.cart?.length) {
      for (const item of user.cart) {
        const mysqlProductId =
          productMap[item.productId?.toString()];

        if (!mysqlProductId) continue;

        await db.execute(
          `
          INSERT INTO cart_items
          (
            cart_id,
            product_id,
            quantity
          )
          VALUES (?, ?, ?)
          `,
          [
            cartId,
            mysqlProductId,
            item.quantity || 1,
          ]
        );
      }
    }
  }

  console.log("✅ Carts migrated");

  // =====================================================
  // ORDERS
  // =====================================================
  console.log("Migrating orders...");

  const orders = await ordersCollection.find({}).toArray();

  for (const order of orders) {
    const mysqlUserId =
      userMap[order.userId?.toString()];

    const [orderResult] = await db.execute(
      `
      INSERT INTO orders
      (
        mongo_id,
        user_id,
        method,
        customer_name,
        customer_phone,
        customer_address,
        pickup_date,
        pickup_time,
        total,
        status,
        created_at,
        updated_at
      )
      VALUES
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        order._id.toString(),
        mysqlUserId,

        order.method,

        order.info?.name || null,
        order.info?.phone || null,
        order.info?.address || null,
        order.info?.date || null,
        order.info?.time || null,

        order.total,
        order.status,

        order.createdAt || null,
        order.updatedAt || null,
      ]
    );

    const mysqlOrderId = orderResult.insertId;

    if (order.items?.length) {
      for (const item of order.items) {
        const mysqlProductId =
          productMap[item.productId?.toString()];

        if (!mysqlProductId) continue;

        await db.execute(
          `
          INSERT INTO order_items
          (
            order_id,
            product_id,
            quantity,
            price
          )
          VALUES (?, ?, ?, ?)
          `,
          [
            mysqlOrderId,
            mysqlProductId,
            item.quantity,
            item.price,
          ]
        );
      }
    }
  }

  console.log(`✅ Orders: ${orders.length}`);

  console.log("🎉 MIGRATION COMPLETED");
} catch (error) {
  console.error(error);
} finally {
  await db.end();
  await mongoose.disconnect();
}