// models/Product.js
// This file defines the "shape" of a Product document in MongoDB.

const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Product title is required"], trim: true },
    description: { type: String, required: [true, "Product description is required"] },
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price cannot be negative"] },
    originalPrice: { type: Number, default: 0 },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Men", "Women", "Kids", "Footwear", "Accessories", "Home", "Other"],
    },
    condition: {
      type: String,
      required: [true, "Condition is required"],
      enum: ["New", "Like New", "Good", "Fair"],
    },
    brand: { type: String, default: "Unbranded" },
    size: {
      type: String,
      enum: ["XS", "S", "M", "L", "XL", "XXL", "One Size", ""],
      default: "",
    },
    color: {
      type: String,
      enum: [
        "Black", "White", "Red", "Blue", "Green", "Yellow",
        "Pink", "Grey", "Brown", "Beige", "Multicolor", "Other", "",
      ],
      default: "",
    },
    images: { type: [String], default: [] },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    location: { type: String, default: "" },
    quantity: { type: Number, default: 1, min: [0, "Quantity cannot be negative"] },
    isApproved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
