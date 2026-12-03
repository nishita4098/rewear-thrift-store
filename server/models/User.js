const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Step 1: Define the schema (the structure/rules for a User)
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true, // removes accidental extra spaces
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // no two users can share an email
      lowercase: true, // always store emails in lowercase to avoid duplicates like Test@x.com vs test@x.com
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
    phone: {
      type: String,
      default: "",
    },
    address: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["user", "admin"], // only these two values are allowed
      default: "user",
    },
    avatar: {
      type: String,
      default: "", // will hold a Cloudinary image URL later
    },
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product", // each entry refers to a Product document
      },
    ],
    cart: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        quantity: {
          type: Number,
          default: 1,
          min: 1,
        },
      },
    ],
  },
  {
    timestamps: true, // automatically adds createdAt and updatedAt fields
  }
);

// Step 2: Before saving a user, automatically hash their password
// "pre save" means: run this function right before a document is saved to MongoDB
userSchema.pre("save", async function (next) {
  // Only hash the password if it's new or being changed
  // (prevents re-hashing an already-hashed password when updating other fields)
  if (!this.isModified("password")) {
    return next();
  }

  const salt = await bcrypt.genSalt(10); // generates random "noise" to strengthen the hash
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Step 3: Add a helper method to compare a typed password with the stored hash
// We'll use this during login
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Step 4: Create the Model from the schema and export it
const User = mongoose.model("User", userSchema);

module.exports = User;