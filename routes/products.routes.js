const express = require("express");
const fs = require("fs");
const router = express.Router();

router.get("/", (req, res) => {
  const data = JSON.parse(fs.readFileSync("db.json"));
  res.json(data.products);
});

module.exports = router;
