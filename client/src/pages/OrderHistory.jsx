// pages/OrderHistory.jsx
// This page shows all of the logged-in user's past orders.

import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { FaBoxOpen } from "react-icons/fa";
import { getMyOrders } from "../services/orderService";
import { AuthContext } from "../context/AuthContext";

function OrderHistory() {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getMyOrders(user.token);
        setOrders(data);
      } catch (err) {
        console.error("Failed to load orders", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <p className="text-ink/60">Please log in to view your orders.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <p className="text-ink/50">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-cream px-6 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-display text-3xl font-semibold">Your Orders</h1>
          <Link to="/" className="text-clay hover:underline text-sm">
            &larr; Continue Shopping
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center bg-white rounded-lg border border-ink/5 py-16 px-6">
            <FaBoxOpen className="text-5xl text-ink/20 mb-4" />
            <p className="text-lg font-medium text-ink/70 mb-1">No orders yet.</p>
            <p className="text-sm text-ink/40 mb-6">
              When you place an order, it'll show up here.
            </p>
            <Link
              to="/"
              className="bg-clay text-white px-6 py-2.5 rounded-md hover:bg-clay-dark transition font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-lg shadow-sm border border-ink/5 p-5">
                <div className="flex justify-between items-start mb-3 flex-wrap gap-2">
                  <div>
                    <p className="text-sm text-ink/50">
                      Order placed on {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-ink/30">Order ID: {order._id}</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-xs bg-moss/15 text-moss-dark px-2 py-1 rounded-full font-medium">
                      {order.paymentStatus}
                    </span>
                    <span className="text-xs bg-clay/15 text-clay-dark px-2 py-1 rounded-full font-medium capitalize">
                      {order.deliveryStatus}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 border-t border-ink/10 pt-3">
                  {order.products.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-ink/60">
                        {item.product ? item.product.title : "Product no longer available"} × {item.quantity}
                      </span>
                      <span className="font-medium">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-ink/10 mt-3 pt-3 flex justify-between items-center">
                  <span className="font-semibold">Total</span>
                  <span className="text-lg font-bold text-clay">₹{order.totalPrice}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderHistory;
