import React, { createContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const userData = await authAPI.getMe();
          setUser(userData);
        } catch (error) {
          console.error("Failed to load user profile:", error);
          // Token is invalid/expired
          logout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = async (username, password) => {
    setLoading(true);
    try {
      const data = await authAPI.login(username, password);
      localStorage.setItem('token', data.access_token);
      setToken(data.access_token);
      // Profile fetching will be triggered by useEffect due to token state change
      return { success: true };
    } catch (error) {
      setLoading(false);
      return {
        success: false,
        error: error.response?.data?.detail || "Invalid login credentials",
      };
    }
  };

  const register = async (username, email, password, address = '', phone = '') => {
    setLoading(true);
    try {
      await authAPI.register(username, email, password, address, phone);
      // Automatically log in after successful registration
      return await login(username, password);
    } catch (error) {
      setLoading(false);
      return {
        success: false,
        error: error.response?.data?.detail || "Registration failed. Try again.",
      };
    }
  };

  const updateProfile = async (address, phone, avatar) => {
    try {
      const updatedUser = await authAPI.updateProfile({ address, phone, avatar });
      setUser(updatedUser);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || "Failed to update profile",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
