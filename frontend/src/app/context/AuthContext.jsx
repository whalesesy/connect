import { createContext, useState, useEffect, useContext } from "react";
import { api, setAuthToken } from "../services/api";
const AuthContext = createContext({});
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const loadStoredAuth = async () => {
      try {
        const storedToken = localStorage.getItem("auth_token");
        const storedUser = localStorage.getItem("auth_user");
        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);
          setAuthToken(storedToken);
          api.get("/auth/me").then((res) => {
            setUser(res);
            localStorage.setItem("auth_user", JSON.stringify(res));
          }).catch((err) => {
            console.log("[AuthContext] Background token verification failed:", err.message);
            logout();
          });
        }
      } catch (e) {
        console.error("[AuthContext] Failed to load stored auth session:", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadStoredAuth();
  }, []);
  const login = async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password });
      const { token: apiToken, user: userData } = res;
      localStorage.setItem("auth_token", apiToken);
      localStorage.setItem("auth_user", JSON.stringify(userData));
      setToken(apiToken);
      setUser(userData);
      setAuthToken(apiToken);
      return { success: true };
    } catch (err) {
      console.error("[AuthContext] Login error:", err.message);
      return {
        success: false,
        message: err.message || "Login failed. Please check credentials."
      };
    }
  };
  const register = async (formData) => {
    try {
      const res = await api.post("/auth/register", formData);
      const { token: apiToken, user: userData } = res;
      localStorage.setItem("auth_token", apiToken);
      localStorage.setItem("auth_user", JSON.stringify(userData));
      setToken(apiToken);
      setUser(userData);
      setAuthToken(apiToken);
      return { success: true };
    } catch (err) {
      console.error("[AuthContext] Registration error:", err.message);
      return {
        success: false,
        message: err.message || "Registration failed."
      };
    }
  };
  const updateProfile = async (formData) => {
    try {
      const res = await api.put("/users/profile", formData);
      localStorage.setItem("auth_user", JSON.stringify(res));
      setUser(res);
      return { success: true, user: res };
    } catch (err) {
      console.error("[AuthContext] Profile update error:", err.message);
      return {
        success: false,
        message: err.message || "Failed to update profile."
      };
    }
  };
  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setToken(null);
    setUser(null);
    setAuthToken(null);
  };
  return <AuthContext.Provider value={{ user, token, isLoading, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>;
};
export const useAuth = () => useContext(AuthContext);
