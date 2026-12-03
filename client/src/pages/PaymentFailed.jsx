// pages/PaymentFailed.jsx
// Stripe redirects the user here if they cancel or the payment fails.

import { Link } from "react-router-dom";
import { FaTimesCircle } from "react-icons/fa";

function PaymentFailed() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-cream px-4 text-center">
      <FaTimesCircle className="text-red-500 text-6xl mb-4" />
      <h1 className="text-2xl font-bold mb-2">Payment Failed</h1>
      <p className="text-gray-600 mb-6">
        Something went wrong, or the payment was cancelled. Your cart has been saved.
      </p>
      <Link
        to="/cart"
        className="bg-clay text-white px-6 py-2 rounded-md hover:bg-clay transition"
      >
        Return to Cart
      </Link>
    </div>
  );
}

export default PaymentFailed;