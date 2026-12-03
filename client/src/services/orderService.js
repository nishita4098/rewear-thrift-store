// services/orderService.js
// This file contains all Axios calls related to orders.

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const authHeader = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

// Confirms a Stripe session was paid, and creates the Order on our backend
export const confirmOrder = async (sessionId, shippingAddress, token) => {
  const response = await axios.post(
    `${API_URL}/orders/confirm`,
    { sessionId, shippingAddress },
    authHeader(token)
  );
  return response.data;
};

// Gets the logged-in user's past orders
export const getMyOrders = async (token) => {
  const response = await axios.get(`${API_URL}/orders`, authHeader(token));
  return response.data;
};