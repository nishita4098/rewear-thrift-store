// controllers/cartController.js
// This file contains the logic for viewing, adding to, updating, and removing from the cart.

const User = require("../models/User");

// @desc    Get the logged-in user's cart (with full product details)
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res) => {
  try {
    // .populate("cart.product") replaces each product ID inside the cart
    // array with the full product document (title, price, image, etc.)
    const user = await User.findById(req.user._id).populate("cart.product");

    res.status(200).json(user.cart);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Add a product to the cart (or increase quantity if already there)
// @route   POST /api/cart/:productId
// @access  Private
const addToCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body; // optional - how many to add, defaults to 1

    const user = await User.findById(req.user._id);

    // Check if this product is already in the cart
    const existingItem = user.cart.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      // Already in cart - just increase the quantity
      existingItem.quantity += quantity || 1;
    } else {
      // Not in cart yet - add a new entry
      user.cart.push({ product: productId, quantity: quantity || 1 });
    }

    await user.save();

    // Re-fetch with populate so the response includes full product details
    const updatedUser = await User.findById(req.user._id).populate("cart.product");
    res.status(200).json(updatedUser.cart);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update the quantity of a specific cart item
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    const user = await User.findById(req.user._id);

    const item = user.cart.find(
      (item) => item.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    item.quantity = quantity;
    await user.save();

    const updatedUser = await User.findById(req.user._id).populate("cart.product");
    res.status(200).json(updatedUser.cart);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Remove a product from the cart entirely
// @route   DELETE /api/cart/:productId
// @access  Private
const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);

    user.cart = user.cart.filter(
      (item) => item.product.toString() !== productId
    );

    await user.save();

    const updatedUser = await User.findById(req.user._id).populate("cart.product");
    res.status(200).json(updatedUser.cart);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart };