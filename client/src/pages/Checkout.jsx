// pages/Checkout.jsx
// This page lets the user review their cart, enter a shipping address,
// and then redirects them to Stripe to actually pay.

import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { getCart } from "../services/cartService";
import { createCheckoutSession } from "../services/paymentService";
import { AuthContext } from "../context/AuthContext";

function Checkout() {
  const { user } = useContext(AuthContext);

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const data = await getCart(user.token);
        setCartItems(data);
      } catch (err) {
        console.error("Failed to load cart", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchCart();
    } else {
      setLoading(false);
    }
  }, [user]);

  const totalPrice = cartItems.reduce((total, item) => {
    if (!item.product) return total;
    return total + item.product.price * item.quantity;
  }, 0);

  const onSubmit = async (addressData) => {
    sessionStorage.setItem("shippingAddress", JSON.stringify(addressData));

    try {
      setRedirecting(true);
      const { url } = await createCheckoutSession(user.token);
      window.location.href = url;
    } catch (error) {
      alert("Failed to start payment. Please try again.");
      setRedirecting(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <p className="text-ink/60">Please log in to checkout.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <p className="text-ink/50">Loading checkout...</p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-cream gap-3">
        <p className="text-ink/60">Your cart is empty.</p>
        <Link to="/" className="text-clay hover:underline">
          Go shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-cream px-6 py-10">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-ink/5">
          <h2 className="font-display text-2xl font-semibold mb-4">Shipping Address</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input
                type="text"
                className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                {...register("fullName", { required: "Full name is required" })}
              />
              {errors.fullName && (
                <p className="text-red-600 text-sm mt-1">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Phone Number</label>
              <input
                type="tel"
                className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                {...register("phone", {
                  required: "Phone number is required",
                  pattern: { value: /^[0-9]{10}$/, message: "Enter a valid 10-digit number" },
                })}
              />
              {errors.phone && (
                <p className="text-red-600 text-sm mt-1">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Address Line</label>
              <input
                type="text"
                className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                {...register("addressLine", { required: "Address is required" })}
              />
              {errors.addressLine && (
                <p className="text-red-600 text-sm mt-1">{errors.addressLine.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">City</label>
                <input
                  type="text"
                  className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                  {...register("city", { required: "City is required" })}
                />
                {errors.city && (
                  <p className="text-red-600 text-sm mt-1">{errors.city.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Pincode</label>
                <input
                  type="text"
                  className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                  {...register("pincode", {
                    required: "Pincode is required",
                    pattern: { value: /^[0-9]{6}$/, message: "Enter a valid 6-digit pincode" },
                  })}
                />
                {errors.pincode && (
                  <p className="text-red-600 text-sm mt-1">{errors.pincode.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">State</label>
              <input
                type="text"
                className="w-full border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                {...register("state", { required: "State is required" })}
              />
              {errors.state && (
                <p className="text-red-600 text-sm mt-1">{errors.state.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || redirecting}
              className="w-full bg-clay text-white py-3 rounded-md hover:bg-clay-dark transition font-semibold disabled:opacity-50"
            >
              {redirecting ? "Redirecting to payment..." : "Continue to Payment"}
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-ink/5 h-fit">
          <h2 className="font-display text-2xl font-semibold mb-4">Order Summary</h2>

          <div className="space-y-3 mb-4">
            {cartItems.map((item) =>
              item.product ? (
                <div key={item.product._id} className="flex justify-between text-sm">
                  <span className="text-ink/60">
                    {item.product.title} × {item.quantity}
                  </span>
                  <span className="font-medium">₹{item.product.price * item.quantity}</span>
                </div>
              ) : null
            )}
          </div>

          <div className="border-t border-ink/10 pt-4 flex justify-between items-center">
            <span className="font-semibold">Total</span>
            <span className="text-2xl font-bold text-clay">₹{totalPrice}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
