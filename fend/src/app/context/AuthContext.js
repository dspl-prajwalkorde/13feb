'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';
import { jwtDecode } from 'jwt-decode';


const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (token) {
      try {
        const decoded = jwtDecode(token);

        if (!decoded.sub || !decoded.roles) {
          throw new Error('Invalid token structure');
        }

        setUser({
          id: decoded.sub,
          roles: decoded.roles,
          full_name: decoded.full_name,
        });

      } catch (err) {
        console.error("Invalid token:", err.message);
        // Clear invalid token without redirecting
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        document.cookie = 'access_token=; Max-Age=0; path=/;';
        setUser(null);
      }
    }

    setLoading(false);
  }, []);


  const login = async (email, password) => {
    setLoading(true);
    try {
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      const res = await api.post("/api/auth/login", {
        email,
        password,
      });

      if (!res.data?.access_token || !res.data?.user) {
        throw new Error('Invalid response from server');
      }

      const token = res.data.access_token;
      const user = res.data.user;

      // LocalStorage (client usage)
      localStorage.setItem("access_token", token);
      localStorage.setItem('user', JSON.stringify(user))


      // Cookie (middleware usage)
      document.cookie = `access_token=${token}; path=/;`;

      setUser(user);

      return user;
    } catch (err) {
      console.error("LOGIN FAILED:", err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };


  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem("user");   // 🔥 Add this if storing user
    sessionStorage.clear();
    document.cookie = 'access_token=; Max-Age=0; path=/;';
    setUser(null);

    window.location.href = "/auth/login";
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
