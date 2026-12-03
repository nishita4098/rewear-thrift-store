// config/db.js
// This file's only job: connect our server to the MongoDB database.

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // mongoose.connect() reads our secret connection string from .env
    // and attempts to connect to the real database in the cloud
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails (wrong password, no internet, etc.), log it clearly
    console.error(`MongoDB Connection Error: ${error.message}`);

    // Stop the whole app — there's no point running a server
    // that can't talk to its database
    process.exit(1);
  }
};

module.exports = connectDB;
