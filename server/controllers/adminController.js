// controllers/adminController.js
// This file contains logic only admins can use: managing products, users, and orders.

const Product = require("../models/Product");
const User = require("../models/User");
const Order = require("../models/Order");
const Notification = require("../models/Notification");

// @desc    Get ALL products, regardless of approval status (admins need to see pending ones too)
// @route   GET /api/admin/products
// @access  Private/Admin
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({})
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Approve a product listing
// @route   PUT /api/admin/products/:id/approve
// @access  Private/Admin
const approveProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

   product.isApproved = true;
    await product.save();

    // Notify the seller that their listing is now live
    await Notification.create({
      user: product.seller,
      message: `Your product "${product.title}" has been approved and is now live!`,
      type: "product_approved",
    });

    res.status(200).json({ message: "Product approved", product });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Reject (delete) a product listing
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
const rejectProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await product.deleteOne();

    res.status(200).json({ message: "Product rejected and removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    // Exclude passwords from the response, same as we always do
    const users = await User.find({}).select("-password").sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.deleteOne();

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all orders across every user
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "name email")
      .populate("products.product", "title")
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
// @desc    Get sales/revenue analytics for the admin dashboard
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = async (req, res) => {
  try {
    // Only count orders that were actually paid
    const paidOrders = await Order.find({ paymentStatus: "paid" }).populate(
      "products.product",
      "category"
    );

    // Total revenue: sum up every paid order's total price
    const totalRevenue = paidOrders.reduce((sum, order) => sum + order.totalPrice, 0);

    // Simple counts across the platform
    const totalOrders = paidOrders.length;
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();

    // Build a revenue breakdown by category
    // We walk through every product in every paid order, and tally revenue per category
    const categoryTotals = {}; // e.g. { Men: 1500, Women: 900 }

    paidOrders.forEach((order) => {
      order.products.forEach((item) => {
        if (!item.product) return; // skip if the product was deleted
        const category = item.product.category;
        const itemRevenue = item.price * item.quantity;

        // If we haven't seen this category yet, start it at 0
        categoryTotals[category] = (categoryTotals[category] || 0) + itemRevenue;
      });
    });

    // Convert { Men: 1500, Women: 900 } into an array format that's
    // easier for the frontend chart library to use:
    // [{ category: "Men", revenue: 1500 }, { category: "Women", revenue: 900 }]
    const categoryBreakdown = Object.keys(categoryTotals).map((category) => ({
      category,
      revenue: categoryTotals[category],
    }));

    res.status(200).json({
      totalRevenue,
      totalOrders,
      totalUsers,
      totalProducts,
      categoryBreakdown,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getAllProducts,
  approveProduct,
  rejectProduct,
  getAllUsers,
  deleteUser,
  getAllOrders,
  getAnalytics,
};