// pages/PaymentSuccess.jsx
// Stripe redirects the user here after a successful payment.
// This page confirms the payment with our backend and creates the Order.

import { useEffect, useState, useContext } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import { confirmOrder } from "../services/orderService";
import { AuthContext } from "../context/AuthContext";

function PaymentSuccess() {
  const { user } = useContext(AuthContext);
  // useSearchParams reads the ?key=value parts of the current URL
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState("confirming"); // "confirming" | "success" | "error"

  useEffect(() => {
    const confirm = async () => {
      if (!sessionId || !user) {
        setStatus("error");
        return;
      }

      try {
        // Read back the shipping address we saved in Checkout.jsx (Phase 14/15)
        const savedAddress = sessionStorage.getItem("shippingAddress");
        const shippingAddress = savedAddress ? JSON.parse(savedAddress) : {};

        await confirmOrder(sessionId, shippingAddress, user.token);

        // Clean up - we don't need this temporary data anymore
        sessionStorage.removeItem("shippingAddress");

        setStatus("success");
      } catch (err) {
        console.error("Order confirmation failed", err);
        setStatus("error");
      }
    };

    confirm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, user]);

  if (status === "confirming") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Confirming your order...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
        <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
        <p className="text-gray-600 mb-6">
          We couldn't confirm your order details, but if you were charged, please contact support.
        </p>
        <Link to="/" className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <FaCheckCircle className="text-green-500 text-6xl mb-4" />
      <h1 className="text-2xl font-bold mb-2">Payment Successful!</h1>
      <p className="text-gray-600 mb-6">
        Thank you for your order. Your payment has been processed successfully.
      </p>
      <div className="flex gap-3">
        <Link
          to="/orders"
          className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-300 transition"
        >
          View Orders
        </Link>
        <Link
          to="/"
          className="bg-clay text-white px-6 py-2 rounded-md hover:bg-clay transition"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default PaymentSuccess;
