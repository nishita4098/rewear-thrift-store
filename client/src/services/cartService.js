// services/cartService.js
// This file contains all Axios calls related to the cart.

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const authHeader = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

// Get the logged-in user's cart (full product details)
export const getCart = async (token) => {
  const response = await axios.get(`${API_URL}/cart`, authHeader(token));
  return response.data;
};

// Add a product to the cart
export const addToCart = async (productId, quantity, token) => {
  const response = await axios.post(
    `${API_URL}/cart/${productId}`,
    { quantity },
    authHeader(token)
  );
  return response.data;
};

// Update the quantity of a cart item
export const updateCartItem = async (productId, quantity, token) => {
  const response = await axios.put(
    `${API_URL}/cart/${productId}`,
    { quantity },
    authHeader(token)
  );
  return response.data;
};

// Remove a product from the cart
export const removeFromCart = async (productId, token) => {
  const response = await axios.delete(`${API_URL}/cart/${productId}`, authHeader(token));
  return response.data;
};