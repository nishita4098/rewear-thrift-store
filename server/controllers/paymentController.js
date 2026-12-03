const Stripe = require("stripe");
const User = require("../models/User");

// Initialize Stripe using our secret key from .env
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// @desc    Create a Stripe Checkout session for the user's cart
// @route   POST /api/payment/create-checkout-session
// @access  Private
const createCheckoutSession = async (req, res) => {
  try {
    // Get the user's cart with full product details
    const user = await User.findById(req.user._id).populate("cart.product");

    if (!user.cart || user.cart.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    // Stripe needs each cart item converted into its own specific format
    // called "line_items" - this describes what's being purchased
    const line_items = user.cart
      .filter((item) => item.product) // skip any deleted products
      .map((item) => ({
        price_data: {
          currency: "inr",
          product_data: {
            name: item.product.title,
          },
          // Stripe expects amounts in the smallest currency unit (paise, not rupees)
          // so we multiply by 100
          unit_amount: Math.round(item.product.price * 100),
        },
        quantity: item.quantity,
      }));

    // Create the actual Checkout session with Stripe
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      // These URLs are where Stripe sends the user back to, after payment
      success_url: `${process.env.CLIENT_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/payment-failed`,
    });

    // Send the session URL back to the frontend, so it can redirect the browser there
    res.status(200).json({ url: session.url });
  } catch (error) {
    res.status(500).json({ message: "Payment session creation failed", error: error.message });
  }
};

module.exports = { createCheckoutSession };