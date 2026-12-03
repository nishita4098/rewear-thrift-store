// pages/AddProduct.jsx
// This page lets a logged-in user create a new product listing.

import { useContext } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { createProduct } from "../services/productService";
import { AuthContext } from "../context/AuthContext";

function AddProduct() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description);
      formData.append("price", data.price);
      formData.append("originalPrice", data.originalPrice || 0);
      formData.append("category", data.category);
      formData.append("condition", data.condition);
      formData.append("brand", data.brand || "");
      formData.append("size", data.size || "");
      formData.append("color", data.color || "");
      formData.append("location", data.location || "");

      if (data.images && data.images.length > 0) {
        for (let i = 0; i < data.images.length; i++) {
          formData.append("images", data.images[i]);
        }
      }

      await createProduct(formData, user.token);
      alert("Product listed successfully! It will be visible after admin approval.");
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create product.");
    }
  };

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <p className="text-ink/60">Please log in to add a product.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-cream px-4 py-10">
      <div className="w-full max-w-lg bg-white p-8 rounded-lg shadow-sm border border-ink/5">
        <h2 className="font-display text-2xl font-semibold text-center mb-6">List a Product</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
              {...register("title", { required: "Title is required" })}
            />
            {errors.title && <p className="text-red-600 text-sm mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              rows="3"
              className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
              {...register("description", { required: "Description is required" })}
            />
            {errors.description && (
              <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Selling Price (₹)</label>
              <input
                type="number"
                className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                {...register("price", { required: "Price is required", min: 1 })}
              />
              {errors.price && <p className="text-red-600 text-sm mt-1">{errors.price.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Original Price (₹) <span className="text-ink/40 font-normal">optional</span>
              </label>
              <input
                type="number"
                placeholder="e.g. 1800"
                className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                {...register("originalPrice", { min: 0 })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
              {...register("category", { required: "Category is required" })}
            >
              <option value="">Select category</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
              <option value="Footwear">Footwear</option>
              <option value="Accessories">Accessories</option>
              <option value="Home">Home</option>
              <option value="Other">Other</option>
            </select>
            {errors.category && (
              <p className="text-red-600 text-sm mt-1">{errors.category.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Condition</label>
            <select
              className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
              {...register("condition", { required: "Condition is required" })}
            >
              <option value="">Select condition</option>
              <option value="New">New</option>
              <option value="Like New">Like New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
            {errors.condition && (
              <p className="text-red-600 text-sm mt-1">{errors.condition.message}</p>
            )}
          </div>

          {/* Size + Color side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Size <span className="text-ink/40 font-normal">optional</span>
              </label>
              <select
                className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                {...register("size")}
              >
                <option value="">Select size</option>
                <option value="XS">XS</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
                <option value="One Size">One Size</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Color <span className="text-ink/40 font-normal">optional</span>
              </label>
              <select
                className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                {...register("color")}
              >
                <option value="">Select color</option>
                <option value="Black">Black</option>
                <option value="White">White</option>
                <option value="Red">Red</option>
                <option value="Blue">Blue</option>
                <option value="Green">Green</option>
                <option value="Yellow">Yellow</option>
                <option value="Pink">Pink</option>
                <option value="Grey">Grey</option>
                <option value="Brown">Brown</option>
                <option value="Beige">Beige</option>
                <option value="Multicolor">Multicolor</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Brand (optional)</label>
            <input
              type="text"
              className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
              {...register("brand")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Location</label>
            <input
              type="text"
              className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
              {...register("location")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Product Photos (up to 5)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
              {...register("images")}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-clay text-white py-2 rounded-md hover:bg-clay-dark transition disabled:opacity-50"
          >
            {isSubmitting ? "Listing..." : "List Product"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;
