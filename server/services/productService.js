// services/productService.js
// This file contains all Axios calls related to products.

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

// Get all approved products (public, no login needed)
// filters can include: keyword, category, condition, minPrice, maxPrice
export const getProducts = async (filters = {}) => {
  const response = await axios.get(`${API_URL}/products`, {
    params: filters,
  });
  return response.data;
};

// Get lightweight title suggestions for autocomplete
export const getSearchSuggestions = async (keyword) => {
  const response = await axios.get(`${API_URL}/products/suggestions`, {
    params: { keyword },
  });
  return response.data;
};

// Get a single product by ID (public)
export const getProductById = async (id) => {
  const response = await axios.get(`${API_URL}/products/${id}`);
  return response.data;
};

// Create a new product (requires login - token must be passed in)
export const createProduct = async (formData, token) => {
  const response = await axios.post(`${API_URL}/products`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};
