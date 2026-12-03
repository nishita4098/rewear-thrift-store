// routes/adminRoutes.js
// This file defines the API endpoints only admins can use.
// Every route here requires BOTH being logged in AND having role: "admin".

const express = require("express");
const router = express.Router();
const {
  getAllProducts,
  approveProduct,
  rejectProduct,
  getAllUsers,
  deleteUser,
  getAllOrders,
  getAnalytics,
} = require("../controllers/adminController");
const { protect, admin } = require("../middleware/authMiddleware");

// Products
router.get("/products", protect, admin, getAllProducts);
router.put("/products/:id/approve", protect, admin, approveProduct);
router.delete("/products/:id", protect, admin, rejectProduct);

// Users
router.get("/users", protect, admin, getAllUsers);
router.delete("/users/:id", protect, admin, deleteUser);

// Orders
router.get("/orders", protect, admin, getAllOrders);
// Analytics
router.get("/analytics", protect, admin, getAnalytics);
module.exports = router;