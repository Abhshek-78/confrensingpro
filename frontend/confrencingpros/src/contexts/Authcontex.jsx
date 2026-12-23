import { useCallback, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config.js";
import { AuthContext } from "./AuthContext.js";

const client = axios.create({
  baseURL: API_BASE_URL
});

export const AuthProvider = ({ children }) => {
  const [userData, setUserdata] = useState(() => {
    const token = localStorage.getItem("token");
    return token ? { token } : null;
  });
  const router = useNavigate();

  const handleRegister = useCallback(async (name, email, password) => {
    const request = await client.post("/register", {
      name,
      email,
      password
    });

    if (request.status === 201) {
      return request.data.message;
    }
  }, []);

  const handleLogin = useCallback(async (email, password) => {
    const request = await client.post("/login", {
      email,
      password
    });

    if (request.status === 200) {
      setUserdata(request.data);
      localStorage.setItem("token", request.data.token);
      router("/");
      return request.data.message || "Login successful";
    }
  }, [router]);

  const handleLogout = useCallback(() => {
    setUserdata(null);
    localStorage.removeItem("token");
  }, []);

  const getUserhistory = useCallback(async () => {
    const token = localStorage.getItem("token");
    const response = await client.get("/get-all-history", {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data;
  }, []);

  const data = {
    handleRegister,
    handleLogin,
    handleLogout,
    getUserhistory,
    userData,
  };

  return (
    <AuthContext.Provider value={data}>
      {children}
    </AuthContext.Provider>
  );
};