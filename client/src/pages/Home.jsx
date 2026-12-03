// pages/Home.jsx
// This page shows a hero section, search results/filters, and the product grid.

import { useState, useEffect, useContext } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { FaHeart, FaRegHeart, FaFilter, FaStar } from "react-icons/fa";
import { getProducts } from "../services/productService";
import { getWishlist, addToWishlist, removeFromWishlist } from "../services/wishlistService";
import { addToCart } from "../services/cartService";
import { AuthContext } from "../context/AuthContext";

// A nice, free-to-use hero image (thrifted clothing rack) from Unsplash
const HERO_IMAGE =
  "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=1600&q=80";

function Home() {
  const { user } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const keywordFromUrl = searchParams.get("keyword") || "";
  const categoryFromUrl = searchParams.get("category") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlistIds, setWishlistIds] = useState([]);

  const [filters, setFilters] = useState({
    category: categoryFromUrl,
    condition: "",
    minPrice: "",
    maxPrice: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  const fetchProducts = async (activeFilters) => {
    try {
      setLoading(true);
      const data = await getProducts(activeFilters);
      setProducts(data);
    } catch (err) {
      setError("Failed to load products. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    if (!user) return;
    try {
      const data = await getWishlist(user.token);
      setWishlistIds(data.map((product) => product._id));
    } catch (err) {
      console.error("Failed to load wishlist", err);
    }
  };

  // Re-fetch whenever the URL's keyword OR category changes
  // (a Navbar search, or a Navbar "Categories" dropdown click)
  useEffect(() => {
    const combined = { ...filters, category: categoryFromUrl || filters.category, keyword: keywordFromUrl };
    fetchProducts(combined);
    fetchWishlist();
    if (categoryFromUrl) {
      setFilters((prev) => ({ ...prev, category: categoryFromUrl }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, keywordFromUrl, categoryFromUrl]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleApply = (e) => {
    e.preventDefault();
    fetchProducts({ ...filters, keyword: keywordFromUrl });
  };

  const handleReset = () => {
    const emptyFilters = { category: "", condition: "", minPrice: "", maxPrice: "" };
    setFilters(emptyFilters);
    setSearchParams({});
    fetchProducts(emptyFilters);
  };

  const clearKeyword = () => {
    setSearchParams(categoryFromUrl ? { category: categoryFromUrl } : {});
    fetchProducts({ ...filters, keyword: "" });
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      alert("Please log in to use the wishlist.");
      return;
    }
    const isWishlisted = wishlistIds.includes(productId);
    try {
      if (isWishlisted) {
        await removeFromWishlist(productId, user.token);
        setWishlistIds((prev) => prev.filter((id) => id !== productId));
      } else {
        await addToWishlist(productId, user.token);
        setWishlistIds((prev) => [...prev, productId]);
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handleAddToCart = async (productId) => {
    if (!user) {
      alert("Please log in to add items to your cart.");
      return;
    }
    try {
      await addToCart(productId, 1, user.token);
      alert("Added to cart!");
    } catch (err) {
      alert("Failed to add to cart.");
    }
  };

  const activeFilterCount = [
    filters.category,
    filters.condition,
    filters.minPrice,
    filters.maxPrice,
  ].filter(Boolean).length;

  // Scrolls down to the product grid when "Start Shopping" is clicked
  const scrollToProducts = () => {
    document.getElementById("product-grid")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* ---------- HERO SECTION ---------- */}
      <div className="relative h-[480px] flex items-center justify-center overflow-hidden">
        {/* Background image */}
        <img
          src={HERO_IMAGE}
          alt="Thrifted clothing"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Gradient overlay - darkens the image so white text stays readable */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/50 to-ink/80" />

        {/* Hero content */}
        <div className="relative z-10 text-center px-6 max-w-2xl">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-cream mb-3">
            Give Clothes a Second Life
          </h1>
          <p className="text-cream/90 mb-6 text-lg">
            Buy <span className="text-clay font-medium">•</span> Sell{" "}
            <span className="text-clay font-medium">•</span> Save Money{" "}
            <span className="text-clay font-medium">•</span> Save Earth
          </p>

          <div className="flex flex-wrap justify-center gap-3 mb-10">
            <button
              onClick={scrollToProducts}
              className="bg-rust text-white px-6 py-3 rounded-md hover:bg-rust-dark transition font-semibold"
            >
              Start Shopping
            </button>
            <Link
              to={user ? "/add-product" : "/register"}
              className="bg-rust text-white px-6 py-3 rounded-md hover:bg-rust-dark transition font-semibold"
            >
              Sell an Item
            </Link>
          </div>

          {/* Stats row - illustrative numbers */}
          <div className="flex flex-wrap justify-center gap-8 text-cream">
            <div>
              <p className="text-2xl font-bold">25,000+</p>
              <p className="text-sm text-cream/70">Products Listed</p>
            </div>
            <div>
              <p className="text-2xl font-bold flex items-center gap-1 justify-center">
                4.8 <FaStar className="text-yellow-400 text-lg" />
              </p>
              <p className="text-sm text-cream/70">Rating</p>
            </div>
            <div>
              <p className="text-2xl font-bold">50,000+</p>
              <p className="text-sm text-cream/70">Happy Users</p>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- MAIN CONTENT ---------- */}
      <div id="product-grid" className="px-6 py-10">
        <div className="max-w-6xl mx-auto">
          {/* Value props row */}
          <div className="flex flex-wrap justify-center gap-3 mb-2 text-sm">
            <span className="bg-white border border-ink/10 px-3 py-1.5 rounded-full text-ink/70">
              🌱 Eco Friendly
            </span>
            <span className="bg-white border border-ink/10 px-3 py-1.5 rounded-full text-ink/70">
              💰 Save Money
            </span>
            <span className="bg-white border border-ink/10 px-3 py-1.5 rounded-full text-ink/70">
              ♻️ Reduce Waste
            </span>
            <span className="bg-white border border-ink/10 px-3 py-1.5 rounded-full text-ink/70">
              🔄 Circular Fashion
            </span>
          </div>
          <p className="text-center text-sm text-moss-dark mb-8">
            🌱 Every purchase saves clothes from landfills.
          </p>

          {keywordFromUrl && (
            <div className="mb-4 flex items-center gap-2">
              <span className="text-sm text-ink/60">
                Showing results for <span className="font-semibold text-ink">"{keywordFromUrl}"</span>
              </span>
              <button onClick={clearKeyword} className="text-xs text-clay hover:underline">
                Clear
              </button>
            </div>
          )}

          <div className="mb-4">
            <button
              onClick={() => setShowFilters((prev) => !prev)}
              className="flex items-center gap-2 bg-white border border-ink/15 px-4 py-2 rounded-md hover:bg-ink/5 transition text-sm font-medium"
            >
              <FaFilter />
              Filters
              {activeFilterCount > 0 && (
                <span className="bg-clay text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {showFilters && (
            <form
              onSubmit={handleApply}
              className="mb-8 bg-white p-4 rounded-lg shadow-sm flex flex-wrap gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-medium text-ink/60 mb-1">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange("category", e.target.value)}
                  className="border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                >
                  <option value="">All Categories</option>
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Kids">Kids</option>
                  <option value="Footwear">Footwear</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Home">Home</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink/60 mb-1">Condition</label>
                <select
                  value={filters.condition}
                  onChange={(e) => handleFilterChange("condition", e.target.value)}
                  className="border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                >
                  <option value="">Any Condition</option>
                  <option value="New">New</option>
                  <option value="Like New">Like New</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink/60 mb-1">Min Price</label>
                <input
                  type="number"
                  placeholder="0"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange("minPrice", e.target.value)}
                  className="w-24 border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink/60 mb-1">Max Price</label>
                <input
                  type="number"
                  placeholder="No limit"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
                  className="w-28 border border-ink/15 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-clay"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-clay text-white px-5 py-2 rounded-md hover:bg-clay-dark transition"
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-ink/10 text-ink px-4 py-2 rounded-md hover:bg-ink/20 transition"
                >
                  Reset
                </button>
              </div>
            </form>
          )}

          {loading && <p className="text-ink/50">Loading products...</p>}
          {error && <p className="text-red-600">{error}</p>}
          {!loading && !error && products.length === 0 && (
            <p className="text-ink/50">No products match your search/filters.</p>
          )}

          {/* ---------- PRODUCT GRID ---------- */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => {
              const isWishlisted = wishlistIds.includes(product._id);
              // Only show a discount badge if a real original price was set, and it's higher
              const hasDiscount =
                product.originalPrice > 0 && product.originalPrice > product.price;
              const discountPercent = hasDiscount
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : 0;

              return (
                <div
                  key={product._id}
                  className="group relative bg-white rounded-xl shadow-sm overflow-hidden border border-ink/5
                             transition-all duration-300 ease-out
                             hover:shadow-xl hover:-translate-y-1"
                >
                  <button
                    onClick={() => toggleWishlist(product._id)}
                    className="absolute top-2 right-2 z-10 bg-white rounded-full p-2 shadow-md hover:scale-110 transition"
                    aria-label="Toggle wishlist"
                  >
                    {isWishlisted ? (
                      <FaHeart className="text-clay" />
                    ) : (
                      <FaRegHeart className="text-ink/30" />
                    )}
                  </button>

                  {/* Discount badge */}
                  {hasDiscount && (
                    <span className="absolute top-2 left-2 z-10 bg-clay text-white text-xs font-bold px-2 py-1 rounded-md">
                      {discountPercent}% OFF
                    </span>
                  )}

                  {/* Image - fixed height, consistent crop, zooms slightly on hover */}
                  <div className="relative h-48 bg-ink/5 overflow-hidden rounded-t-xl">
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-ink/30">
                        No Image Yet
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="font-semibold text-lg truncate">{product.title}</h3>
                    <p className="text-sm text-ink/50">
                      {product.category} • {product.condition}
                      {hasDiscount && (
                        <>
                          {" "}
                          • <span className="line-through">Original ₹{product.originalPrice}</span>
                        </>
                      )}
                    </p>

                    {/* Price row */}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <p className="text-clay font-bold text-lg">₹{product.price}</p>
                    </div>

                    <p className="text-xs text-moss-dark mt-1">🚚 Free Delivery • 🌱 Pre-loved</p>

                    <button
                      onClick={() => handleAddToCart(product._id)}
                      className="w-full mt-3 bg-moss text-white py-2 rounded-md hover:bg-moss-dark transition text-sm"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
