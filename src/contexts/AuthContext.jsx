// src/contexts/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { apiConfig } from '../services/apiConfig';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        if (parsedUser) {
          setUser(parsedUser);
          setIsAuthenticated(true);

          const isVerified =
            Boolean(parsedUser.email_verified_at) ||
            parsedUser.email_verified === true;
          setNeedsVerification(!isVerified);
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
        clearAuthData();
      }
    } else {
      setIsAuthenticated(false);
    }
    setLoading(false);
  };

  const clearAuthData = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
    setNeedsVerification(false);
  };

  const login = (userData, token, emailVerified = false) => {
    localStorage.setItem('access_token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);

    const isVerified =
      emailVerified ||
      Boolean(userData?.email_verified_at) ||
      userData?.email_verified === true;
    setNeedsVerification(!isVerified);
  };

  const verifyEmail = () => {
    if (!user) return;
    const updatedUser = { ...user, email_verified_at: new Date().toISOString() };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    setNeedsVerification(false);
  };

  const logout = async () => {
    const token = localStorage.getItem('access_token');

    try {
      if (token) {
        await fetch(`${apiConfig.baseURL}/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });
      }
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      clearAuthData();
    }
  };

  // Helper functions untuk cek role
  const isAdmin = () => user?.role === 'admin';
  const isUser = () => user?.role === 'user' || user?.role === 'customer';
  const isEmailVerified = () => !needsVerification;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
        verifyEmail,
        isAdmin,
        isUser,
        isEmailVerified,
        needsVerification,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};