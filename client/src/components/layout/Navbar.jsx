// components/layout/Navbar.jsx
// A single shared navigation bar, used across every page.
// Includes a Categories dropdown, global search with autocomplete, cart, notifications, and auth links.

import { useState, useEffect, useContext, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaBell, FaUserCircle, FaSearch, FaChevronDown } from "react-icons/fa";
import { AuthContext } from "../../context/AuthContext";
import { getMyNotifications, markAsRead, markAllAsRead } from "../../services/notificationService";
import { getSearchSuggestions } from "../../services/productService";

const CATEGORIES = ["Men", "Women", "Kids", "Footwear", "Accessories", "Home", "Other"];

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showCategories, setShowCategories] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimer = useRef(null);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const data = await getMyNotifications(user.token);
      setNotifications(data);
    } catch (err) {
      console.error("Failed to load notifications", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await markAsRead(notification._id, user.token);
        setNotifications((prev) =>
          prev.map((n) => (n._id === notification._id ? { ...n, isRead: true } : n))
        );
      } catch (err) {
        console.error("Failed to mark as read", err);
      }
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead(user.token);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate("/");
  };

  const runSearch = (term) => {
    setShowSuggestions(false);
    navigate(`/?keyword=${encodeURIComponent(term)}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    runSearch(searchTerm);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (value.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceTimer.current = setTimeout(async () => {
      try {
        const results = await getSearchSuggestions(value);
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
      } catch (err) {
        console.error("Failed to load suggestions", err);
      }
    }, 300);
  };

  const handleSuggestionSelect = (title) => {
    setSearchTerm(title);
    runSearch(title);
  };

  // Navigates home filtered by a specific category
  const handleCategorySelect = (category) => {
    setShowCategories(false);
    navigate(`/?category=${encodeURIComponent(category)}`);
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <nav className="bg-cream border-b border-ink/10 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center gap-4">
        <Link to="/" className="font-display text-2xl font-semibold text-ink flex-shrink-0">
          Re<span className="text-clay">Wear</span>
        </Link>

        {/* Categories dropdown */}
        <div className="relative hidden md:block flex-shrink-0">
          <button
            onClick={() => setShowCategories((prev) => !prev)}
            onBlur={() => setTimeout(() => setShowCategories(false), 150)}
            className="flex items-center gap-1.5 text-ink/70 hover:text-clay transition text-sm font-medium px-2 py-2"
          >
            Categories <FaChevronDown className="text-xs" />
          </button>

          {showCategories && (
            <div className="absolute left-0 mt-2 w-44 bg-white border border-ink/10 rounded-md shadow-lg z-40 py-1">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleCategorySelect(cat);
                  }}
                  className="px-4 py-2 text-sm hover:bg-cream cursor-pointer"
                >
                  {cat}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Global search bar with autocomplete */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md hidden sm:flex relative">
          <div className="flex w-full border border-ink/15 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-clay">
            <input
              type="text"
              placeholder="Search for products..."
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              onBlur={() => setShowSuggestions(false)}
              className="flex-1 px-3 py-2 outline-none text-sm bg-white"
              autoComplete="off"
            />
            <button
              type="submit"
              className="bg-clay text-white px-4 hover:bg-clay-dark transition"
              aria-label="Search"
            >
              <FaSearch />
            </button>
          </div>

          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-ink/10 rounded-md shadow-lg z-40 overflow-hidden">
              {suggestions.map((title, index) => (
                <div
                  key={index}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSuggestionSelect(title);
                  }}
                  className="px-4 py-2 text-sm hover:bg-cream cursor-pointer flex items-center gap-2"
                >
                  <FaSearch className="text-ink/30 text-xs" />
                  {title}
                </div>
              ))}
            </div>
          )}
        </form>

        <div className="flex items-center gap-5 flex-shrink-0">
          {user && (
            <>
              <div className="relative">
                <button
                  onClick={() => setShowNotifications((prev) => !prev)}
                  className="text-ink/70 hover:text-clay transition text-xl relative"
                  aria-label="Notifications"
                >
                  <FaBell />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-clay text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 bg-white rounded-lg shadow-lg border border-ink/10 z-20 max-h-96 overflow-y-auto">
                    <div className="flex justify-between items-center p-3 border-b border-ink/10">
                      <span className="font-semibold text-sm">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-xs text-clay hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p className="text-sm text-ink/50 p-4">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          onClick={() => handleNotificationClick(n)}
                          className={`p-3 text-sm border-b border-ink/5 cursor-pointer hover:bg-cream ${
                            n.isRead ? "text-ink/50" : "text-ink font-medium bg-clay/5"
                          }`}
                        >
                          {n.message}
                          <p className="text-xs text-ink/40 mt-1">
                            {new Date(n.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <Link to="/cart" className="text-ink/70 hover:text-clay transition text-xl" aria-label="Cart">
                <FaShoppingCart />
              </Link>

              <div className="relative">
                <button
                  onClick={() => setShowUserMenu((prev) => !prev)}
                  className="text-ink/70 hover:text-clay transition text-2xl"
                  aria-label="Account menu"
                >
                  <FaUserCircle />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-3 w-48 bg-white rounded-lg shadow-lg border border-ink/10 z-20 py-2">
                    <p className="px-4 py-1 text-sm text-ink/50 truncate">{user.name}</p>
                    <Link
                      to="/add-product"
                      onClick={() => setShowUserMenu(false)}
                      className="block px-4 py-2 text-sm hover:bg-cream"
                    >
                      Sell an Item
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setShowUserMenu(false)}
                      className="block px-4 py-2 text-sm hover:bg-cream"
                    >
                      My Orders
                    </Link>
                    {user.role === "admin" && (
                      <Link
                        to="/admin"
                        onClick={() => setShowUserMenu(false)}
                        className="block px-4 py-2 text-sm hover:bg-cream"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-clay hover:bg-cream"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {!user && (
            <>
              <Link to="/login" className="text-ink/70 hover:text-clay transition text-sm font-medium">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-clay text-white px-4 py-2 rounded-md hover:bg-clay-dark transition text-sm font-medium"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile search bar */}
      <form onSubmit={handleSearchSubmit} className="px-6 pb-4 flex sm:hidden relative">
        <div className="flex w-full border border-ink/15 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-clay">
          <input
            type="text"
            placeholder="Search for products..."
            value={searchTerm}
            onChange={handleSearchChange}
            onBlur={() => setShowSuggestions(false)}
            className="flex-1 px-3 py-2 outline-none text-sm bg-white"
            autoComplete="off"
          />
          <button type="submit" className="bg-clay text-white px-4" aria-label="Search">
            <FaSearch />
          </button>
        </div>
        {showSuggestions && (
          <div className="absolute top-full left-6 right-6 mt-1 bg-white border border-ink/10 rounded-md shadow-lg z-40 overflow-hidden">
            {suggestions.map((title, index) => (
              <div
                key={index}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSuggestionSelect(title);
                }}
                className="px-4 py-2 text-sm hover:bg-cream cursor-pointer"
              >
                {title}
              </div>
            ))}
          </div>
        )}
      </form>
    </nav>
  );
}

export default Navbar;
