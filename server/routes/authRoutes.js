// routes/authRoutes.js
// This file defines the actual API endpoints (URLs) for authentication.

const express = require("express");
const router = express.Router();
const { registerUser, loginUser } = require("../controllers/authController");

// When someone sends a POST request to /api/auth/register,
// run the registerUser function from our controller
router.post("/register", registerUser);

// When someone sends a POST request to /api/auth/login,
// run the loginUser function from our controller
router.post("/login", loginUser);

module.exports = router;