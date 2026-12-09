// src/layouts/AdminLayout.jsx
import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true); // Untuk collapse di Desktop
  const [mobileOpen, setMobileOpen] = useState(false);  // Untuk drawer di Mobile
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const location = useLocation();

  const menuItems = [
    { 
      name: 'Dashboard', 
      path: '/admin', 
      icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' 
    },
    { 
      name: 'Kelola Gedung', 
      path: '/admin/gedung', 
      icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' 
    },
    { 
      name: 'Kelola Reservasi', 
      path: '/admin/reservasi', 
      icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' 
    },
    { 
      name: 'Kelola Customer', 
      path: '/admin/customer', 
      icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' 
    },
  ];

  // Cek menu aktif otomatis berdasarkan URL
  const isMenuActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex h-screen bg-gray-50 text-[#001427] overflow-hidden">
      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-[#001427]/60 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-80 shadow-xl border border-gray-100">
            <h3 className="text-lg font-bold text-[#001427] mb-2">Konfirmasi Keluar</h3>
            <p className="text-gray-600 mb-5 text-sm">Apakah Anda yakin ingin keluar dari sistem?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:text-[#001427] hover:bg-gray-100 rounded-lg transition-colors font-medium"
              >
                Batal
              </button>
              <button
                onClick={() => setShowLogoutConfirm(false)}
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

      {/* Sidebar (Menggunakan Rich Black #001427 seperti Navbar & Footer Frontend) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 lg:static bg-[#001427] text-white shadow-xl border-r border-white/10 transition-all duration-300 flex flex-col
        ${mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}
        ${sidebarOpen ? 'lg:w-64' : 'lg:w-20'}`}
      >
        {/* Logo Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between h-16">
          {(sidebarOpen || mobileOpen) && (
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-8 h-8 bg-[#BF0603] rounded-lg flex items-center justify-center text-white font-bold flex-shrink-0 shadow-sm">
                S
              </div>
              <div>
                <h1 className="text-lg font-bold text-white leading-none">SIREN</h1>
                <span className="text-[11px] text-[#F4D58D] font-medium">Admin Panel</span>
              </div>
            </div>
          )}

          {/* Tombol Collapse Desktop */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex p-2 rounded-lg text-gray-300 hover:bg-white/10 hover:text-[#F4D58D] transition-colors mx-auto"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={sidebarOpen ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'}
              />
            </svg>
          </button>

          {/* Tombol Close Mobile */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const active = isMenuActive(item.path);
              return (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center p-3 rounded-lg transition-colors ${
                      active
                        ? 'bg-[#BF0603] text-white font-semibold shadow-md shadow-[#BF0603]/20'
                        : 'text-gray-300 hover:bg-white/5 hover:text-[#F4D58D]'
                    } ${!sidebarOpen && 'lg:justify-center'}`}
                  >
                    <svg
                      className={`w-5 h-5 flex-shrink-0 ${active ? 'text-white' : 'text-[#708D81]'}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                    </svg>
                    {(sidebarOpen || mobileOpen) && (
                      <span className="ml-3 whitespace-nowrap">{item.name}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Sidebar: Lihat Website & Profile */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <Link
            to="/"
            className={`flex items-center p-2.5 text-sm text-gray-300 rounded-lg hover:bg-white/5 hover:text-[#F4D58D] transition-colors ${
              !sidebarOpen && 'lg:justify-center'
            }`}
          >
            <svg className="w-5 h-5 flex-shrink-0 text-[#708D81]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            {(sidebarOpen || mobileOpen) && <span className="ml-3">Lihat Website</span>}
          </Link>

          <div className={`flex items-center pt-3 border-t border-white/10 ${!sidebarOpen ? 'lg:justify-center' : 'space-x-3'}`}>
            <div className="w-10 h-10 bg-[#BF0603] rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0 border border-[#F4D58D]/40">
              A
            </div>
            {(sidebarOpen || mobileOpen) && (
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium text-white truncate">Admin Disbudpar</p>
                <button
                  onClick={() => setShowLogoutConfirm(true)}
                  className="flex items-center text-xs text-gray-400 hover:text-[#F4D58D] transition-colors mt-1"
                >
                  <svg className="w-3.5 h-3.5 mr-1 text-[#BF0603]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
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
              {/* Mobile Hamburger Button */}
              <button
                onClick={() => setMobileOpen(true)}
                className="p-2 rounded-lg text-white bg-[#001427] hover:bg-[#001427]/90 lg:hidden transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <div>
                <h2 className="text-base lg:text-lg font-bold text-[#001427] leading-tight">
                  Welcome back, Admin Disbudpar!
                </h2>
                <p className="text-xs text-gray-500 hidden sm:block">
                  Here's what's happening today
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 lg:space-x-4">
              {/* Notification Bell */}
              <button className="p-2 text-gray-500 hover:text-[#001427] relative transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#BF0603] rounded-full"></span>
              </button>

              {/* Profile Dropdown */}
              <div className="relative group">
                <button className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="w-8 h-8 bg-[#F4D58D]/40 border border-[#F4D58D] rounded-full flex items-center justify-center text-[#001427] text-sm font-bold">
                    A
                  </div>
                  <span className="text-sm font-medium text-[#001427] hidden sm:inline">
                    Admin Disbudpar
                  </span>
                </button>

                {/* Dropdown Menu */}
                <div className="absolute right-0 top-12 w-52 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-40">
                  <div className="p-4 border-b border-gray-100">
                    <p className="font-bold text-[#001427] text-sm">Admin Disbudpar</p>
                    <p className="text-xs text-gray-500">admin@siren.go.id</p>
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