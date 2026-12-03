// controllers/authController.js
// This file contains the actual logic for registering and logging in users.

const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Small helper function: creates a signed JWT token for a given user ID
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },           // data we store inside the token
    process.env.JWT_SECRET,   // secret key used to sign it (only our server knows this)
    { expiresIn: "30d" }      // token automatically becomes invalid after 30 days
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Step 1: Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    // Step 2: Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    // Step 3: Create the user
    // Note: password hashing happens automatically via the pre-save hook in User.js
    const user = await User.create({ name, email, password });

    // Step 4: Generate a token so the user is logged in immediately after registering
    const token = generateToken(user._id);

    // Step 5: Send back the user info (never send the password back!) + token
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Login an existing user
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    // Step 1: Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Step 2: Compare typed password with the hashed one in the database
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Step 3: Generate a token and send it back
    const token = generateToken(user._id);

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { registerUser, loginUser };