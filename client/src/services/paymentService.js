// services/paymentService.js
// This file contains the Axios call that starts the Stripe payment process.

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

// Asks our backend to create a Stripe Checkout session,
// and returns the special Stripe URL to redirect the user to
export const createCheckoutSession = async (token) => {
  const response = await axios.post(
    `${API_URL}/payment/create-checkout-session`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data; // { url: "https://checkout.stripe.com/..." }
};