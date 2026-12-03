// controllers/productController.js
// This file contains all the logic for creating, reading, updating, and deleting products.

const Product = require("../models/Product");

// @desc    Create a new product listing
// @route   POST /api/products
// @access  Private
const createProduct = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      originalPrice,
      category,
      condition,
      brand,
      size,
      color,
      location,
      quantity,
    } = req.body;

    if (!title || !description || !price || !category || !condition) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const imageUrls = req.files ? req.files.map((file) => file.path) : [];

    const product = await Product.create({
      title,
      description,
      price,
      originalPrice: originalPrice || 0,
      category,
      condition,
      brand,
      size: size || "",
      color: color || "",
      location,
      quantity,
      images: imageUrls,
      seller: req.user._id,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all products (supports keyword search + many filters)
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const {
      keyword,
      category,
      condition,
      minPrice,
      maxPrice,
      brand,
      location,
      size,
      color,
    } = req.query;

    let filter = { isApproved: true };

    if (keyword) {
      filter.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];
    }

    if (category) filter.category = category;
    if (condition) filter.condition = condition;
    if (size) filter.size = size;
    if (color) filter.color = color;

    // Brand and Location are free-ish text, so use a partial, case-insensitive match
    if (brand) filter.brand = { $regex: brand, $options: "i" };
    if (location) filter.location = { $regex: location, $options: "i" };

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const products = await Product.find(filter)
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get lightweight search suggestions (just titles) for autocomplete
// @route   GET /api/products/suggestions?keyword=...
// @access  Public
const getSearchSuggestions = async (req, res) => {
  try {
    const { keyword } = req.query;

    if (!keyword || keyword.trim().length < 2) {
      return res.status(200).json([]);
    }

    const matches = await Product.find({
      isApproved: true,
      title: { $regex: keyword, $options: "i" },
    })
      .select("title")
      .limit(8);

    const uniqueTitles = [...new Set(matches.map((p) => p.title))];

    res.status(200).json(uniqueTitles);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get a single product by its ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("seller", "name email");
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update a product (only the original seller can do this)
// @route   PUT /api/products/:id
// @access  Private
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to edit this product" });
    }

    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a product (only the original seller can do this)
// @route   DELETE /api/products/:id
// @access  Private
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this product" });
    }

    await product.deleteOne();
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getSearchSuggestions,
  getProductById,
  updateProduct,
  deleteProduct,
};
