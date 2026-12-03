// services/notificationService.js
// This file contains all Axios calls related to notifications.

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const authHeader = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const getMyNotifications = async (token) => {
  const response = await axios.get(`${API_URL}/notifications`, authHeader(token));
  return response.data;
};

export const markAsRead = async (notificationId, token) => {
  const response = await axios.put(
    `${API_URL}/notifications/${notificationId}/read`,
    {},
    authHeader(token)
  );
  return response.data;
};

export const markAllAsRead = async (token) => {
  const response = await axios.put(
    `${API_URL}/notifications/read-all`,
    {},
    authHeader(token)
  );
  return response.data;
};