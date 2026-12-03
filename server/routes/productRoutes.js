// routes/productRoutes.js
// This file defines the API endpoints for products.

const express = require("express");
const router = express.Router();
const {
  createProduct,
  getProducts,
  getSearchSuggestions,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Public routes - anyone can view products, no login required
router.get("/", getProducts);

// IMPORTANT: "/suggestions" must come BEFORE "/:id" -
// otherwise Express would think "suggestions" is an :id value
router.get("/suggestions", getSearchSuggestions);

router.get("/:id", getProductById);

// Private routes - "protect" middleware runs first to check login status
router.post("/", protect, upload.array("images", 5), createProduct);
router.put("/:id", protect, updateProduct);
router.delete("/:id", protect, deleteProduct);

module.exports = router;
