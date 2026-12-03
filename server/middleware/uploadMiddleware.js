// middleware/uploadMiddleware.js
// This file configures Multer to send uploaded files directly to Cloudinary.

const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

// Tell Multer to use Cloudinary as the storage destination
// instead of saving files locally on our server
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "rewear-products", // organizes uploads into a folder in Cloudinary
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
  },
});

// "upload" is now a ready-to-use middleware
const upload = multer({ storage });

module.exports = upload;