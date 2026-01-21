const express = require("express");
const fs = require("fs");
const router = express.Router();

const readDB = () => JSON.parse(fs.readFileSync("db.json"));

// 1️⃣ ALL ORDERS
router.get("/allorders", (req, res) => {
  const orders = readDB().orders;
  res.json({ count: orders.length, orders });
});

// 2️⃣ CANCELLED ORDERS
router.get("/cancelled-orders", (req, res) => {
  const orders = readDB().orders.filter(o => o.status === "cancelled");
  res.json({ count: orders.length, orders });
});

// 3️⃣ SHIPPED ORDERS
router.get("/shipped", (req, res) => {
  const orders = readDB().orders.filter(o => o.status === "shipped");
  res.json({ count: orders.length, orders });
});

// 4️⃣ TOTAL REVENUE BY PRODUCT
router.get("/total-revenue/:productId", (req, res) => {
  const data = readDB();
  const product = data.products.find(p => p.id == req.params.productId);

  if (!product) return res.status(404).json({ message: "Product not found" });

  const totalRevenue = data.orders
    .filter(o => o.productId == product.id && o.status !== "cancelled")
    .reduce((sum, o) => sum + o.quantity * product.price, 0);

  res.json({ productId: product.id, totalRevenue });
});

// 5️⃣ OVERALL REVENUE
router.get("/alltotalrevenue", (req, res) => {
  const data = readDB();

  const totalRevenue = data.orders
    .filter(o => o.status !== "cancelled")
    .reduce((sum, o) => {
      const product = data.products.find(p => p.id === o.productId);
      return sum + o.quantity * product.price;
    }, 0);

  res.json({ totalRevenue });
});

module.exports = router;
