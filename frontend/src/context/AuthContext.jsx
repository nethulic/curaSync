// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);     // patient OR staff user object
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // On app load, try patient first, then staff
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/auth/me");
        setUser(data);
      } catch {
        try {
          const { data } = await api.get("/staff/me");
          setUser(data);
        } catch {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /**
   * login(form, isStaff = false)
   * - patient: POST /auth/login → GET /auth/me
   * - staff:   POST /staff/login → GET /staff/me
   */
  const login = async (form, isStaff = false) => {
    const loginUrl = isStaff ? "/staff/login" : "/auth/login";
    const meUrl    = isStaff ? "/staff/me"    : "/auth/me";
    await api.post(loginUrl, form);
    const { data } = await api.get(meUrl);
    setUser(data);
    return true;
  };

  // Try both logouts; ignore failures so one cookie doesn’t block the other
  const logout = async () => {
    try { await api.post("/auth/logout"); } catch {}
    try { await api.post("/staff/logout"); } catch {}
    setUser(null);
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
