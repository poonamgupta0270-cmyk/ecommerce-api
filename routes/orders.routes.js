const express = require("express");
const fs = require("fs");
const router = express.Router();

const readDB = () => JSON.parse(fs.readFileSync("db.json"));
const writeDB = (data) => fs.writeFileSync("db.json", JSON.stringify(data, null, 2));

// 1️⃣ CREATE ORDER
router.post("/", (req, res) => {
  const { productId, quantity } = req.body;
  const data = readDB();

  const product = data.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ message: "Product not found" });

  if (product.stock === 0 || quantity > product.stock)
    return res.status(400).json({ message: "Insufficient stock" });

  const totalAmount = product.price * quantity;

  const newOrder = {
    id: data.orders.length + 1,
    productId,
    quantity,
    totalAmount,
    status: "placed",
    createdAt: new Date().toISOString().slice(0, 10)
  };

  product.stock -= quantity;
  data.orders.push(newOrder);

  writeDB(data);
  res.status(201).json(newOrder);
});

// 2️⃣ GET ALL ORDERS
router.get("/", (req, res) => {
  const data = readDB();
  res.json(data.orders);
});

// 3️⃣ CANCEL ORDER
router.delete("/:orderId", (req, res) => {
  const data = readDB();
  const order = data.orders.find(o => o.id == req.params.orderId);

  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status === "cancelled")
    return res.status(400).json({ message: "Already cancelled" });

  const today = new Date().toISOString().slice(0, 10);
  if (order.createdAt !== today)
    return res.status(400).json({ message: "Cancellation not allowed" });

  order.status = "cancelled";

  const product = data.products.find(p => p.id === order.productId);
  product.stock += order.quantity;

  writeDB(data);
  res.json(order);
});

// 4️⃣ CHANGE STATUS
router.patch("/change-status/:orderId", (req, res) => {
  const data = readDB();
  const order = data.orders.find(o => o.id == req.params.orderId);

  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status === "cancelled" || order.status === "delivered")
    return res.status(400).json({ message: "Status change not allowed" });

  if (order.status === "placed") order.status = "shipped";
  else if (order.status === "shipped") order.status = "delivered";

  writeDB(data);
  res.json(order);
});

module.exports = router;
