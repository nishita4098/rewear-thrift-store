// services/wishlistService.js
// This file contains all Axios calls related to the wishlist.

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

// Small helper to build the Authorization header consistently
const authHeader = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

// Get the logged-in user's wishlist (full product details)
export const getWishlist = async (token) => {
  const response = await axios.get(`${API_URL}/wishlist`, authHeader(token));
  return response.data;
};

// Add a product to the wishlist
export const addToWishlist = async (productId, token) => {
  const response = await axios.post(`${API_URL}/wishlist/${productId}`, {}, authHeader(token));
  return response.data;
};

// Remove a product from the wishlist
export const removeFromWishlist = async (productId, token) => {
  const response = await axios.delete(`${API_URL}/wishlist/${productId}`, authHeader(token));
  return response.data;
};