// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Context & Route Guard
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Layouts
import FrontendLayout from "./layouts/FrontendLayout";
import AdminLayout from "./layouts/AdminLayout";

// ==========================================
// AUTH PAGES (Sesuaikan path jika berbeda)
// ==========================================
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage";

// ==========================================
// FRONTEND PAGES (Customer)
// ==========================================
import HomePage from "./pages/frontend/HomePage";
import BuildingDetailPage from "./pages/frontend/BuildingDetailPage";
import ReservationPage from "./pages/frontend/ReservationPage";
import ReservationSuccessPage from "./pages/frontend/ReservationSuccessPage";
import CustomerReservations from "./pages/frontend/CustomerReservations";

// ==========================================
// BACKEND PAGES (Admin)
// ==========================================
// Dashboard
import AdminDashboard from "./pages/backend/dashboard/AdminDashboard";

// Modul Gedung (Buildings)
import BuildingList from "./pages/backend/buildings/BuildingList";
import BuildingCreate from "./pages/backend/buildings/BuildingCreate";
import BuildingEdit from "./pages/backend/buildings/BuildingEdit";

// Modul Customer (Manajemen User)
import CustomerList from "./pages/backend/customers/CustomerList";
import CustomerCreate from "./pages/backend/customers/CustomerCreate";
import CustomerEdit from "./pages/backend/customers/CustomerEdit";

// Modul Reservasi (Mengelola Status & Jadwal)
import ReservationList from "./pages/backend/reservations/ReservationList";
import ReservationDetail from "./pages/backend/reservations/ReservationDetail";

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* ==========================================
            AUTH ROUTES 
        ========================================== */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        {/* ==========================================
            FRONTEND ROUTES (Menggunakan FrontendLayout)
        ========================================== */}
        <Route path="/" element={<FrontendLayout />}>
          {/* Public Routes */}
          <Route index element={<HomePage />} />
          <Route path="gedung/:slug" element={<BuildingDetailPage />} />

          {/* Protected Customer Routes (Wajib Login & Verifikasi Email) */}
          <Route
            path="reservasi/:id"
            element={
              <ProtectedRoute requiredRoles={["user", "admin"]}>
                <ReservationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="reservation-success"
            element={
              <ProtectedRoute requiredRoles={["user", "admin"]}>
                <ReservationSuccessPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="my-reservations"
            element={
              <ProtectedRoute requiredRoles={["user", "admin"]}>
                <CustomerReservations />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* ==========================================
            ADMIN ROUTES (Dilindungi ProtectedRoute Role 'admin')
        ========================================== */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRoles={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard Utama Admin */}
          <Route index element={<AdminDashboard />} />

          {/* --- Rute CRUD Gedung --- */}
          <Route path="buildings" element={<BuildingList />} />
          <Route path="buildings/create" element={<BuildingCreate />} />
          <Route path="buildings/edit/:id" element={<BuildingEdit />} />

          {/* --- Rute Manajemen User (Customer) --- */}
          <Route path="customers" element={<CustomerList />} />
          <Route path="customers/create" element={<CustomerCreate />} />
          <Route path="customers/edit/:id" element={<CustomerEdit />} />

          {/* --- Rute Kelola Reservasi --- */}
          <Route path="reservations" element={<ReservationList />} />
          <Route path="reservations/:id" element={<ReservationDetail />} />
        </Route>

        {/* Fallback jika rute tidak ditemukan */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
