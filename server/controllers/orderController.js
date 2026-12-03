// controllers/orderController.js
// This file confirms payment with Stripe, creates the Order, and clears the cart.

const Stripe = require("stripe");
const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const Notification = require("../models/Notification");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// @desc    Confirm a Stripe session was actually paid, and create the Order
// @route   POST /api/orders/confirm
// @access  Private
const confirmOrder = async (req, res) => {
  try {
    const { sessionId, shippingAddress } = req.body;

    if (!sessionId) {
      return res.status(400).json({ message: "Missing session ID" });
    }

    // Check if we've already created an order for this exact session
    // (protects against duplicate orders if the page is refreshed)
    const existingOrder = await Order.findOne({ stripeSessionId: sessionId });
    if (existingOrder) {
      return res.status(200).json(existingOrder);
    }

    // Ask Stripe directly: what actually happened with this session?
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return res.status(400).json({ message: "Payment was not completed" });
    }

    // Get the user's cart (still intact at this point) to know what was bought
    const user = await User.findById(req.user._id).populate("cart.product");

    const orderProducts = user.cart
      .filter((item) => item.product)
      .map((item) => ({
        product: item.product._id,
        quantity: item.quantity,
        price: item.product.price, // snapshot the price at time of purchase
      }));

    const totalPrice = orderProducts.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      user: req.user._id,
      products: orderProducts,
      totalPrice,
      paymentStatus: "paid",
      shippingAddress,
      stripeSessionId: sessionId,
    });

    // Clear the user's cart now that the order has been placed
    user.cart = [];
    await user.save();

    // Notify each seller whose product was part of this order
    // (a single order can include products from multiple different sellers)
    for (const item of orderProducts) {
      // Find the full product to know who the seller is and its title
      const soldProduct = await Product.findById(item.product);
      if (soldProduct) {
        await Notification.create({
          user: soldProduct.seller,
          message: `Your product "${soldProduct.title}" was sold! (Qty: ${item.quantity})`,
          type: "product_sold",
        });
      }
    }

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: "Failed to confirm order", error: error.message });
  }
};

// @desc    Get the logged-in user's past orders
// @route   GET /api/orders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("products.product", "title images")
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { confirmOrder, getMyOrders };