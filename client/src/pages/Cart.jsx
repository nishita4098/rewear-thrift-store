// pages/Cart.jsx
// This page shows everything in the logged-in user's cart, with quantity controls and a total.

import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { FaTrash, FaShoppingCart } from "react-icons/fa";
import { getCart, updateCartItem, removeFromCart } from "../services/cartService";
import { AuthContext } from "../context/AuthContext";

function Cart() {
  const { user } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const data = await getCart(user.token);
      setCartItems(data);
    } catch (err) {
      console.error("Failed to load cart", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      const updated = await updateCartItem(productId, newQuantity, user.token);
      setCartItems(updated);
    } catch (err) {
      alert("Failed to update quantity.");
    }
  };

  const handleRemove = async (productId) => {
    try {
      const updated = await removeFromCart(productId, user.token);
      setCartItems(updated);
    } catch (err) {
      alert("Failed to remove item.");
    }
  };

  const totalPrice = cartItems.reduce((total, item) => {
    if (!item.product) return total;
    return total + item.product.price * item.quantity;
  }, 0);

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <p className="text-ink/60">Please log in to view your cart.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <p className="text-ink/50">Loading cart...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-cream px-6 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-display text-3xl font-semibold">Your Cart</h1>
          <Link to="/" className="text-clay hover:underline text-sm">
            &larr; Continue Shopping
          </Link>
        </div>

        {cartItems.length === 0 ? (
          // Empty state - icon + message + call to action
          <div className="flex flex-col items-center justify-center text-center bg-white rounded-lg border border-ink/5 py-16 px-6">
            <FaShoppingCart className="text-5xl text-ink/20 mb-4" />
            <p className="text-lg font-medium text-ink/70 mb-1">Your cart is empty.</p>
            <p className="text-sm text-ink/40 mb-6">Looks like you haven't added anything yet.</p>
            <Link
              to="/"
              className="bg-clay text-white px-6 py-2.5 rounded-md hover:bg-clay-dark transition font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {cartItems.map((item) =>
                item.product ? (
                  <div
                    key={item.product._id}
                    className="bg-white rounded-lg shadow-sm border border-ink/5 p-4 flex items-center gap-4"
                  >
                    <div className="w-20 h-20 bg-ink/5 rounded-md flex items-center justify-center overflow-hidden flex-shrink-0">
                      {item.product.images && item.product.images.length > 0 ? (
                        <img
                          src={item.product.images[0]}
                          alt={item.product.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs text-ink/30">No Image</span>
                      )}
                    </div>

                    <div className="flex-1">
                      <h3 className="font-semibold">{item.product.title}</h3>
                      <p className="text-sm text-ink/50">₹{item.product.price} each</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQuantityChange(item.product._id, item.quantity - 1)}
                        className="w-8 h-8 border border-ink/15 rounded-md hover:bg-ink/5"
                      >
                        -
                      </button>
                      <span className="w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.product._id, item.quantity + 1)}
                        className="w-8 h-8 border border-ink/15 rounded-md hover:bg-ink/5"
                      >
                        +
                      </button>
                    </div>

                    <p className="w-20 text-right font-semibold">
                      ₹{item.product.price * item.quantity}
                    </p>

                    <button
                      onClick={() => handleRemove(item.product._id)}
                      className="text-red-500 hover:text-red-700 p-2"
                      aria-label="Remove item"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ) : null
              )}
            </div>

            <div className="mt-8 bg-white rounded-lg shadow-sm border border-ink/5 p-4 flex justify-between items-center">
              <span className="text-lg font-semibold">Total</span>
              <span className="text-2xl font-bold text-clay">₹{totalPrice}</span>
            </div>

            <Link
              to="/checkout"
              className="block w-full mt-4 bg-clay text-white py-3 rounded-md hover:bg-clay-dark transition font-semibold text-center"
            >
              Proceed to Checkout
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default Cart;
