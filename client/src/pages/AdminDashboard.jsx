// pages/AdminDashboard.jsx
// This page is only meaningful for admins - lets them approve products,
// manage users, view all orders, and see analytics across the platform.

import { useState, useEffect, useContext } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import {
  getAllProducts,
  approveProduct,
  rejectProduct,
  getAllUsers,
  deleteUser,
  getAllOrders,
  getAnalytics,
} from "../services/adminService";
import { AuthContext } from "../context/AuthContext";

function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("analytics");

  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === "analytics") {
        const data = await getAnalytics(user.token);
        setAnalytics(data);
      } else if (activeTab === "products") {
        const data = await getAllProducts(user.token);
        setProducts(data);
      } else if (activeTab === "users") {
        const data = await getAllUsers(user.token);
        setUsers(data);
      } else if (activeTab === "orders") {
        const data = await getAllOrders(user.token);
        setOrders(data);
      }
    } catch (err) {
      console.error("Failed to load admin data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, user]);

  const handleApprove = async (productId) => {
    try {
      await approveProduct(productId, user.token);
      loadData();
    } catch (err) {
      alert("Failed to approve product.");
    }
  };

  const handleReject = async (productId) => {
    if (!window.confirm("Are you sure you want to reject and remove this product?")) return;
    try {
      await rejectProduct(productId, user.token);
      loadData();
    } catch (err) {
      alert("Failed to reject product.");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteUser(userId, user.token);
      loadData();
    } catch (err) {
      alert("Failed to delete user.");
    }
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-cream">
        <p className="text-ink/60">You are not authorized to view this page.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-cream px-6 py-10">
      <div className="max-w-5xl mx-auto">
        <h1 className="font-display text-3xl font-semibold mb-6">Admin Dashboard</h1>

        <div className="flex gap-2 mb-6 flex-wrap">
          {["analytics", "products", "users", "orders"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-md capitalize font-medium transition ${
                activeTab === tab
                  ? "bg-clay text-white"
                  : "bg-white text-ink/60 hover:bg-ink/5 border border-ink/10"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading && <p className="text-ink/50">Loading...</p>}

        {!loading && activeTab === "analytics" && analytics && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-lg shadow-sm border border-ink/5 p-4">
                <p className="text-sm text-ink/50">Total Revenue</p>
                <p className="text-2xl font-bold text-clay">₹{analytics.totalRevenue}</p>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-ink/5 p-4">
                <p className="text-sm text-ink/50">Total Orders</p>
                <p className="text-2xl font-bold">{analytics.totalOrders}</p>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-ink/5 p-4">
                <p className="text-sm text-ink/50">Total Users</p>
                <p className="text-2xl font-bold">{analytics.totalUsers}</p>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-ink/5 p-4">
                <p className="text-sm text-ink/50">Total Products</p>
                <p className="text-2xl font-bold">{analytics.totalProducts}</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-ink/5 p-4">
              <h3 className="font-semibold mb-4">Revenue by Category</h3>
              {analytics.categoryBreakdown.length === 0 ? (
                <p className="text-ink/50 text-sm">No sales data yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.categoryBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2b242015" />
                    <XAxis dataKey="category" stroke="#2b2420" />
                    <YAxis stroke="#2b2420" />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#b5502c" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        )}

        {!loading && activeTab === "products" && (
          <div className="space-y-3">
            {products.length === 0 && <p className="text-ink/50">No products found.</p>}
            {products.map((product) => (
              <div
                key={product._id}
                className="bg-white rounded-lg shadow-sm border border-ink/5 p-4 flex justify-between items-center flex-wrap gap-3"
              >
                <div>
                  <h3 className="font-semibold">{product.title}</h3>
                  <p className="text-sm text-ink/50">
                    ₹{product.price} • {product.category} • Seller: {product.seller?.name}
                  </p>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      product.isApproved
                        ? "bg-moss/15 text-moss-dark"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {product.isApproved ? "Approved" : "Pending Approval"}
                  </span>
                </div>
                <div className="flex gap-2">
                  {!product.isApproved && (
                    <button
                      onClick={() => handleApprove(product._id)}
                      className="bg-moss text-white px-3 py-1.5 rounded-md hover:bg-moss-dark transition text-sm"
                    >
                      Approve
                    </button>
                  )}
                  <button
                    onClick={() => handleReject(product._id)}
                    className="bg-red-600 text-white px-3 py-1.5 rounded-md hover:bg-red-700 transition text-sm"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && activeTab === "users" && (
          <div className="space-y-3">
            {users.map((u) => (
              <div
                key={u._id}
                className="bg-white rounded-lg shadow-sm border border-ink/5 p-4 flex justify-between items-center flex-wrap gap-3"
              >
                <div>
                  <h3 className="font-semibold">{u.name}</h3>
                  <p className="text-sm text-ink/50">{u.email} • {u.role}</p>
                </div>
                {u.role !== "admin" && (
                  <button
                    onClick={() => handleDeleteUser(u._id)}
                    className="bg-red-600 text-white px-3 py-1.5 rounded-md hover:bg-red-700 transition text-sm"
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && activeTab === "orders" && (
          <div className="space-y-3">
            {orders.length === 0 && <p className="text-ink/50">No orders yet.</p>}
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-lg shadow-sm border border-ink/5 p-4">
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <p className="text-sm text-ink/50">
                      {order.user?.name} ({order.user?.email})
                    </p>
                    <p className="text-xs text-ink/30">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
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

export default AdminDashboard;
