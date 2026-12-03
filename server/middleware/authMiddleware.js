
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  // Tokens are sent in the request header like: "Authorization: Bearer <token>"
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      // Extract just the token part (remove the word "Bearer ")
      token = req.headers.authorization.split(" ")[1];

      // Verify the token is genuine and not expired, using our secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find the user this token belongs to, and attach it to the request
      // (excluding the password field for safety)
      req.user = await User.findById(decoded.id).select("-password");

      next(); // token is valid, let the request continue to the controller
    } catch (error) {
      res.status(401).json({ message: "Not authorized, invalid token" });
    }
  }

  if (!token) {
    res.status(401).json({ message: "Not authorized, no token provided" });
  }
};

// A second middleware: checks if the logged-in user is specifically an admin
// We'll use this later for admin-only routes
const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Not authorized as an admin" });
  }
};

module.exports = { protect, admin };