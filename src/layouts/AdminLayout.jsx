// src/layouts/AdminLayout.jsx
import React, { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiHome,
  FiLayers,
  FiCalendar,
  FiUsers,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiExternalLink,
  FiLogOut,
  FiMenu,
  FiBell,
} from "react-icons/fi";
// Uncomment baris di bawah jika AuthContext sudah tersedia:
// import { useAuth } from "../contexts/AuthContext";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Jika menggunakan AuthContext, aktifkan ini:
  // const { user, logout } = useAuth();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    // if (logout) logout();
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setShowLogoutConfirm(false);
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", path: "/admin", icon: FiHome },
    { name: "Kelola Gedung", path: "/admin/buildings", icon: FiLayers },
    { name: "Kelola Reservasi", path: "/admin/reservations", icon: FiCalendar },
    { name: "Kelola Customer", path: "/admin/customers", icon: FiUsers },
  ];

  const isMenuActive = (path) => {
    if (path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(path);
  };

  const adminName = user?.name || "Admin Disbudpar";

  return (
    <div className="flex h-screen bg-gray-50 text-[#001427] overflow-hidden">
      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-[#001427]/60 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-80 shadow-xl border border-gray-100">
            <h3 className="text-lg font-bold text-[#001427] mb-2">
              Konfirmasi Keluar
            </h3>
            <p className="text-gray-600 mb-5 text-sm">
              Apakah Anda yakin ingin keluar dari sistem?
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:text-[#001427] hover:bg-gray-100 rounded-lg transition-colors font-medium"
              >
                Batal
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm bg-[#BF0603] text-white rounded-lg hover:bg-[#8D0801] transition-colors font-medium"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-[#001427]/60 z-30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 lg:static bg-[#001427] text-white shadow-xl border-r border-white/10 transition-all duration-300 flex flex-col
        ${mobileOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0"}
        ${sidebarOpen ? "lg:w-64" : "lg:w-20"}`}
      >
        {/* Logo Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between h-16">
          {(sidebarOpen || mobileOpen) && (
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-8 h-8 bg-[#BF0603] rounded-lg flex items-center justify-center text-white font-bold flex-shrink-0 shadow-sm">
                S
              </div>
              <div>
                <h1 className="text-lg font-bold text-white leading-none">
                  SIREN
                </h1>
                <span className="text-[11px] text-[#F4D58D] font-medium">
                  Admin Panel
                </span>
              </div>
            </div>
          )}

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex p-2 rounded-lg text-gray-300 hover:bg-white/10 hover:text-[#F4D58D] transition-colors mx-auto"
          >
            {sidebarOpen ? (
              <FiChevronLeft className="w-5 h-5" />
            ) : (
              <FiChevronRight className="w-5 h-5" />
            )}
          </button>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const active = isMenuActive(item.path);
              const IconComponent = item.icon;
              return (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center p-3 rounded-lg transition-colors ${
                      active
                        ? "bg-[#BF0603] text-white font-semibold shadow-md shadow-[#BF0603]/20"
                        : "text-gray-300 hover:bg-white/5 hover:text-[#F4D58D]"
                    } ${!sidebarOpen && "lg:justify-center"}`}
                  >
                    <IconComponent
                      className={`w-5 h-5 flex-shrink-0 ${
                        active ? "text-white" : "text-[#708D81]"
                      }`}
                    />
                    {(sidebarOpen || mobileOpen) && (
                      <span className="ml-3 whitespace-nowrap">
                        {item.name}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Sidebar */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <Link
            to="/"
            className={`flex items-center p-2.5 text-sm text-gray-300 rounded-lg hover:bg-white/5 hover:text-[#F4D58D] transition-colors ${
              !sidebarOpen && "lg:justify-center"
            }`}
          >
            <FiExternalLink className="w-5 h-5 flex-shrink-0 text-[#708D81]" />
            {(sidebarOpen || mobileOpen) && (
              <span className="ml-3">Lihat Website</span>
            )}
          </Link>

          <div
            className={`flex items-center pt-3 border-t border-white/10 ${
              !sidebarOpen ? "lg:justify-center" : "space-x-3"
            }`}
          >
            <div className="w-10 h-10 bg-[#BF0603] rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0 border border-[#F4D58D]/40">
              {adminName.charAt(0).toUpperCase()}
            </div>
            {(sidebarOpen || mobileOpen) && (
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium text-white truncate">
                  {adminName}
                </p>
                <button
                  onClick={() => setShowLogoutConfirm(true)}
                  className="flex items-center text-xs text-gray-400 hover:text-[#F4D58D] transition-colors mt-1"
                >
                  <FiLogOut className="w-3.5 h-3.5 mr-1 text-[#BF0603]" />
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="bg-white shadow-sm border-b border-gray-200 z-20">
          <div className="flex items-center justify-between px-4 lg:px-6 h-16">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="p-2 rounded-lg text-white bg-[#001427] hover:bg-[#001427]/90 lg:hidden transition-colors"
              >
                <FiMenu className="w-5 h-5" />
              </button>

              <div>
                <h2 className="text-base lg:text-lg font-bold text-[#001427] leading-tight">
                  Welcome back, {adminName}!
                </h2>
                <p className="text-xs text-gray-500 hidden sm:block">
                  Here's what's happening today
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 lg:space-x-4">
              <button className="p-2 text-gray-500 hover:text-[#001427] relative transition-colors">
                <FiBell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#BF0603] rounded-full"></span>
              </button>

              {/* Profile Dropdown */}
              <div className="relative group">
                <button className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="w-8 h-8 bg-[#F4D58D]/40 border border-[#F4D58D] rounded-full flex items-center justify-center text-[#001427] text-sm font-bold">
                    {adminName.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-[#001427] hidden sm:inline">
                    {adminName}
                  </span>
                </button>

                <div className="absolute right-0 top-12 w-52 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-40">
                  <div className="p-4 border-b border-gray-100">
                    <p className="font-bold text-[#001427] text-sm">
                      {adminName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {user?.email || "admin@siren.go.id"}
                    </p>
                    <span className="inline-block bg-[#F4D58D]/40 text-[#001427] text-[11px] px-2 py-0.5 rounded mt-1.5 font-semibold">
                      Administrator
                    </span>
                  </div>
                  <div className="p-2">
                    <Link
                      to="/admin/profile"
                      className="flex items-center w-full px-3 py-2 text-sm text-[#001427] hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      Manage Profile
                    </Link>
                    <button
                      onClick={() => setShowLogoutConfirm(true)}
                      className="flex items-center w-full px-3 py-2 text-sm text-[#BF0603] hover:bg-[#BF0603]/10 rounded-lg transition-colors font-medium"
                    >
                      Keluar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;