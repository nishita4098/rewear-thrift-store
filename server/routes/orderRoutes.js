// routes/orderRoutes.js
// This file defines the API endpoints for orders.

const express = require("express");
const router = express.Router();
const { confirmOrder, getMyOrders } = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

router.post("/confirm", protect, confirmOrder);
router.get("/", protect, getMyOrders);

module.exports = router;