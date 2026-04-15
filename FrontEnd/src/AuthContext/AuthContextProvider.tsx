import { type ReactNode, useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import axios from "axios";

interface AuthContextProviderProps {
  children: ReactNode;
}

const AuthContextProvider = ({ children }: AuthContextProviderProps) => {
  const [user, setUser] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✅ Load user from localStorage on refresh
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedLogin = localStorage.getItem("isLoggedIn");

    if (storedUser && storedLogin === "true") {
      setUser(JSON.parse(storedUser));
      setIsLoggedIn(true);
    }

    setLoading(false);
  }, []);

  // ✅ LOGIN FUNCTION
  const login = (userData: any) => {
    setUser(userData);
    setIsLoggedIn(true);

    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("isLoggedIn", "true");
  };

  // ✅ LOGOUT FUNCTION
  const logout = async () => {
    try {
      console.log("run");
      await axios.get("http://localhost:5000/api/users/auth/logout", {
        withCredentials: true,
      });

      // ✅ clear client state AFTER API success
      setUser(null);
      setIsLoggedIn(false);

      localStorage.removeItem("user");
      localStorage.removeItem("isLoggedIn");
    } catch (error) {
      console.log("Logout error:", error);

      // ⚠️ fallback: still clear client state
      setUser(null);
      setIsLoggedIn(false);

      localStorage.removeItem("user");
      localStorage.removeItem("isLoggedIn");
    }
  };

  // ✅ Context value
  const value = {
    user,
    isLoggedIn,
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContextProvider;
