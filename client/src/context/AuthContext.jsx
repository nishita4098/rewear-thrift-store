import { createContext, useState, useEffect } from "react";

// Step 1: Create the Context itself (an empty box for now)
export const AuthContext = createContext();

// Step 2: Create a Provider component
// Any component wrapped inside this Provider can access the auth data
export const AuthProvider = ({ children }) => {
  // "user" holds the logged-in user's info (or null if nobody is logged in)
  const [user, setUser] = useState(null);

  // When the app first loads, check if we already have saved login info
  // (so refreshing the page doesn't log the user out)
  useEffect(() => {
    const storedUser = localStorage.getItem("rewearUser");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Call this function after a successful login/register
  const login = (userData) => {
    setUser(userData);
    // Save to localStorage so it survives a page refresh
    localStorage.setItem("rewearUser", JSON.stringify(userData));
  };

  // Call this function to log the user out
  const logout = () => {
    setUser(null);
    localStorage.removeItem("rewearUser");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};