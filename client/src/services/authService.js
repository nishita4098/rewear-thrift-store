import axios from "axios";

// Read the backend URL from our .env file
const API_URL = import.meta.env.VITE_API_URL;

// Register a new user
// Sends a POST request to /api/auth/register with the user's details
export const registerUser = async (userData) => {
  const response = await axios.post(`${API_URL}/auth/register`, userData);
  return response.data; // this will contain { _id, name, email, role, token }
};

// Login an existing user
// Sends a POST request to /api/auth/login with email and password
export const loginUser = async (credentials) => {
  const response = await axios.post(`${API_URL}/auth/login`, credentials);
  return response.data;
};