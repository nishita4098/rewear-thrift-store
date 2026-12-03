// controllers/wishlistController.js
// This file contains the logic for adding, removing, and viewing wishlist items.

const User = require("../models/User");

// @desc    Get the logged-in user's wishlist (with full product details)
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res) => {
  try {
    // req.user comes from our authMiddleware
    // .populate("wishlist") replaces each product ID with the full product document
    const user = await User.findById(req.user._id).populate("wishlist");

    res.status(200).json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Add a product to the wishlist
// @route   POST /api/wishlist/:productId
// @access  Private
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);

    // Avoid adding the same product twice
    // .some() checks if any item in the array matches this condition
    const alreadyExists = user.wishlist.some(
      (id) => id.toString() === productId
    );

    if (alreadyExists) {
      return res.status(400).json({ message: "Product already in wishlist" });
    }

    user.wishlist.push(productId);
    await user.save();

    res.status(200).json({ message: "Added to wishlist", wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Remove a product from the wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);

    // .filter() keeps every item EXCEPT the one matching productId
    user.wishlist = user.wishlist.filter(
      (id) => id.toString() !== productId
    );

    await user.save();

    res.status(200).json({ message: "Removed from wishlist", wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };