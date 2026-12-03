// pages/Wishlist.jsx
// This page shows every product the logged-in user has saved to their wishlist.

import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { getWishlist, removeFromWishlist } from "../services/wishlistService";
import { addToCart } from "../services/cartService";
import { AuthContext } from "../context/AuthContext";

function Wishlist() {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const data = await getWishlist(user.token);
      setProducts(data);
    } catch (err) {
      console.error("Failed to load wishlist", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchWishlist();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Removing here means "un-saving" - so we take it out of the list entirely
  const handleRemove = async (productId) => {
    try {
      await removeFromWishlist(productId, user.token);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
    } catch (err) {
      alert("Failed to remove from wishlist.");
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      await addToCart(productId, 1, user.token);
      alert("Added to cart!");
    } catch (err) {
      alert("Failed to add to cart.");
    }
  };

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <p className="text-ink/60">Please log in to view your wishlist.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <p className="text-ink/50">Loading wishlist...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-cream px-6 py-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-display text-3xl font-semibold">Your Wishlist</h1>
          <Link to="/" className="text-clay hover:underline text-sm">
            &larr; Continue Shopping
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center bg-white rounded-lg border border-ink/5 py-16 px-6">
            <FaRegHeart className="text-5xl text-ink/20 mb-4" />
            <p className="text-lg font-medium text-ink/70 mb-1">Your wishlist is empty.</p>
            <p className="text-sm text-ink/40 mb-6">
              Tap the heart on any product to save it here for later.
            </p>
            <Link
              to="/"
              className="bg-clay text-white px-6 py-2.5 rounded-md hover:bg-clay-dark transition font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div
                key={product._id}
                className="group relative bg-white rounded-xl shadow-sm overflow-hidden border border-ink/5 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
              >
                <button
                  onClick={() => handleRemove(product._id)}
                  className="absolute top-2 right-2 z-10 bg-white rounded-full p-2 shadow-md hover:scale-110 transition"
                  aria-label="Remove from wishlist"
                >
                  <FaHeart className="text-clay" />
                </button>

                <div className="h-48 bg-ink/5 overflow-hidden">
                  {product.images && product.images.length > 0 ? (
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-ink/30">
                      No Image Yet
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-lg truncate">{product.title}</h3>
                  <p className="text-sm text-ink/50">{product.category} • {product.condition}</p>
                  <p className="text-clay font-bold text-lg mt-2">₹{product.price}</p>

                  <button
                    onClick={() => handleAddToCart(product._id)}
                    className="w-full mt-3 bg-moss text-white py-2 rounded-md hover:bg-moss-dark transition text-sm"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Wishlist;
