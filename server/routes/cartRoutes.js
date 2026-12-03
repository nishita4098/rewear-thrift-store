// routes/cartRoutes.js
// This file defines the API endpoints for the cart.
// Every route here requires the user to be logged in.

const express = require("express");
const router = express.Router();
const { getCart, addToCart, updateCartItem, removeFromCart } = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getCart);
router.post("/:productId", protect, addToCart);
router.put("/:productId", protect, updateCartItem);
router.delete("/:productId", protect, removeFromCart);

module.exports = router;