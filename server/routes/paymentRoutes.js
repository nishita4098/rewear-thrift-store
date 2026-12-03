// routes/paymentRoutes.js
// This file defines the API endpoint for creating a Stripe payment session.

const express = require("express");
const router = express.Router();
const { createCheckoutSession } = require("../controllers/paymentController");
const { protect } = require("../middleware/authMiddleware");

router.post("/create-checkout-session", protect, createCheckoutSession);

module.exports = router;