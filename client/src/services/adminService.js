// services/adminService.js
// This file contains all Axios calls for the admin dashboard.

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const authHeader = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

// Products
export const getAllProducts = async (token) => {
  const response = await axios.get(`${API_URL}/admin/products`, authHeader(token));
  return response.data;
};

// Analytics
export const getAnalytics = async (token) => {
  const response = await axios.get(`${API_URL}/admin/analytics`, authHeader(token));
  return response.data;
};

export const approveProduct = async (productId, token) => {
  const response = await axios.put(
    `${API_URL}/admin/products/${productId}/approve`,
    {},
    authHeader(token)
  );
  return response.data;
};

export const rejectProduct = async (productId, token) => {
  const response = await axios.delete(`${API_URL}/admin/products/${productId}`, authHeader(token));
  return response.data;
};

// Users
export const getAllUsers = async (token) => {
  const response = await axios.get(`${API_URL}/admin/users`, authHeader(token));
  return response.data;
};

export const deleteUser = async (userId, token) => {
  const response = await axios.delete(`${API_URL}/admin/users/${userId}`, authHeader(token));
  return response.data;
};

// Orders
export const getAllOrders = async (token) => {
  const response = await axios.get(`${API_URL}/admin/orders`, authHeader(token));
  return response.data;
};