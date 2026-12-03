// models/Notification.js
// This file defines the "shape" of a Notification document in MongoDB.

const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: {
      // Who this notification is FOR (the recipient)
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      // Lets us style/group notifications differently later if needed
      type: String,
      enum: ["product_approved", "product_sold", "general"],
      default: "general",
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Notification = mongoose.model("Notification", notificationSchema);

module.exports = Notification;