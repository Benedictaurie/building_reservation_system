// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({
  children,
  requiredRoles = [], // Contoh: ['admin'], ['user'], atau ['admin', 'user']
  requireVerification = true, // Default true, admin otomatis bypass
}) => {
  const { user, loading, needsVerification, isAdmin, isUser } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#BF0603]"></div>
      </div>
    );
  }

  // 1. CEK LOGIN
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. CEK ROLE
  if (requiredRoles.length > 0) {
    const hasRequiredRole =
      (requiredRoles.includes('admin') && isAdmin()) ||
      (requiredRoles.includes('user') && isUser());

    if (!hasRequiredRole) {
      if (isAdmin()) {
        return <Navigate to="/admin" replace />;
      }
      return <Navigate to="/" replace />;
    }
  }

  // 3. CEK VERIFIKASI EMAIL (Admin dapat melewati tahap ini)
  if (requireVerification && needsVerification) {
    if (isAdmin()) {
      return children;
    }

    if (location.pathname !== '/verify-email') {
      return <Navigate to="/verify-email" state={{ from: location }} replace />;
    }
  }

  // 4. BERI AKSES
  return children;
};

export default ProtectedRoute;