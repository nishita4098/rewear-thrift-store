const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

// Load environment variables FIRST, before requiring any of our own files
// This ensures process.env values are ready before anything else uses them
dotenv.config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes"); 
const cartRoutes = require("./routes/cartRoutes"); 
const paymentRoutes = require("./routes/paymentRoutes"); 
const orderRoutes = require("./routes/orderRoutes"); 
const adminRoutes = require("./routes/adminRoutes"); 
const notificationRoutes = require("./routes/notificationRoutes"); 
connectDB();

const app = express();


app.use(cors());         
app.use(express.json()); 

app.get("/", (req, res) => {
  res.send("ReWear API is running!");
});
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);


// Step 6: Choose a port and start listening
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
