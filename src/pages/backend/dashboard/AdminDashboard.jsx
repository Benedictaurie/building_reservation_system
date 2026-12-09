// src/pages/admin/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiHome, 
  FiClock, 
  FiCheckCircle, 
  FiXCircle,
  FiCalendar,
  FiRefreshCw,
  FiAlertCircle,
  FiDollarSign,
  FiUsers,
  FiFileText
} from 'react-icons/fi';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalBuildings: 0,
    pendingReservations: 0,
    approvedReservations: 0,
    rejectedReservations: 0,
    totalRevenue: 0,
    totalCustomers: 0,
  });

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');
  const [recentReservations, setRecentReservations] = useState([]);
  const [buildingSummary, setBuildingSummary] = useState([]);
  const [apiStatus, setApiStatus] = useState({
    buildings: 'idle',
    reservations: 'idle',
    customers: 'idle',
  });

  // Helper function untuk fetch dengan timeout
  const fetchWithTimeout = (url, options = {}, timeout = 5000) => {
    return Promise.race([
      fetch(url, options),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), timeout)
      ),
    ]);
  };

  // Fetch semua data dashboard SIREN secara paralel
  const fetchDashboardData = async () => {
    try {
      if (initialLoading) setInitialLoading(true);
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');
      const headers = {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        Accept: 'application/json',
      };

      // Panggil API secara paralel (sesuaikan endpoint dengan route Laravel kamu)
      const apiCalls = {
        buildings: fetchWithTimeout('http://localhost:8000/api/admin/buildings', { headers }, 3000)
          .then((res) => (res.ok ? res.json() : Promise.reject('Buildings API failed')))
          .catch(() => {
            setApiStatus((prev) => ({ ...prev, buildings: 'error' }));
            return { success: false, data: [] };
          }),

        reservations: fetchWithTimeout('http://localhost:8000/api/admin/reservations?per_page=5', { headers }, 3000)
          .then((res) => (res.ok ? res.json() : Promise.reject('Reservations API failed')))
          .catch(() => {
            setApiStatus((prev) => ({ ...prev, reservations: 'error' }));
            return { success: false, data: [] };
          }),

        customers: fetchWithTimeout('http://localhost:8000/api/admin/users?per_page=1', { headers }, 3000)
          .then((res) => (res.ok ? res.json() : Promise.reject('Customers API failed')))
          .catch(() => {
            setApiStatus((prev) => ({ ...prev, customers: 'error' }));
            return { success: false, data: [] };
          }),
      };

      const [buildingsRes, reservationsRes, customersRes] = await Promise.allSettled(
        Object.values(apiCalls)
      );

      // Cek apakah semua API gagal (misal backend belum menyala) -> gunakan fallback data SIREN
      const isBuildingsOk = buildingsRes.status === 'fulfilled' && buildingsRes.value.success;
      const isReservationsOk = reservationsRes.status === 'fulfilled' && reservationsRes.value.success;
      const isCustomersOk = customersRes.status === 'fulfilled' && customersRes.value.success;

      if (!isBuildingsOk && !isReservationsOk && !isCustomersOk) {
        throw new Error('Tidak dapat terhubung ke server API. Menampilkan data simulasi.');
      }

      setApiStatus({
        buildings: isBuildingsOk ? 'success' : 'error',
        reservations: isReservationsOk ? 'success' : 'error',
        customers: isCustomersOk ? 'success' : 'error',
      });

      // 1. Proses data Gedung
      let totalBuildings = 0;
      let buildingsList = [];
      if (isBuildingsOk) {
        const bData = buildingsRes.value.data;
        buildingsList = Array.isArray(bData) ? bData : bData?.data || [];
        totalBuildings = buildingsList.length;
      }

      // 2. Proses data Reservasi
      let pendingCount = 0;
      let approvedCount = 0;
      let rejectedCount = 0;
      let totalRevenue = 0;
      let recentList = [];

      if (isReservationsOk) {
        const rData = reservationsRes.value.data;
        const list = Array.isArray(rData) ? rData : rData?.reservations || rData?.data || [];

        if (rData?.statistics) {
          pendingCount = rData.statistics.pending || 0;
          approvedCount = rData.statistics.approved || 0;
          rejectedCount = rData.statistics.rejected || 0;
          totalRevenue = rData.statistics.revenue || 0;
        } else {
          pendingCount = list.filter((r) => r.status === 'pending').length;
          approvedCount = list.filter((r) => r.status === 'approved').length;
          rejectedCount = list.filter((r) => r.status === 'rejected').length;
          totalRevenue = list
            .filter((r) => r.status === 'approved')
            .reduce((sum, r) => sum + (parseFloat(r.total_price) || 0), 0);
        }

        recentList = list.slice(0, 5).map((item) => ({
          id: item.id,
          name: item.user?.name || item.renter_name || 'Penyewa',
          event_name: item.event_name || 'Acara Umum',
          building: item.building?.name || 'Gedung',
          date: item.event_date,
          time: `${item.start_time?.slice(0, 5) || '08:00'} - ${item.end_time?.slice(0, 5) || '17:00'}`,
          total_price: item.total_price || 0,
          status: item.status || 'pending',
        }));
      }

      // 3. Proses data Customer
      let totalCustomers = 0;
      if (isCustomersOk) {
        const cData = customersRes.value.data;
        totalCustomers = cData?.total ?? (Array.isArray(cData) ? cData.length : 0);
      }

      setStats({
        totalBuildings,
        pendingReservations: pendingCount,
        approvedReservations: approvedCount,
        rejectedReservations: rejectedCount,
        totalRevenue,
        totalCustomers,
      });
      setRecentReservations(recentList);
      setBuildingSummary(buildingsList.slice(0, 3));
    } catch (err) {
      setError(err.message);
      // Fallback ke data dummy SIREN agar tampilan tetap berjalan saat development
      setStats({
        totalBuildings: 4,
        pendingReservations: 12,
        approvedReservations: 48,
        rejectedReservations: 3,
        totalRevenue: 87500000,
        totalCustomers: 134,
      });

      setRecentReservations([
        { id: 1, name: 'I Wayan Sudana', event_name: 'Pentas Seni Budaya', building: 'Sasana Budaya', date: '2026-12-20', time: '08:00 - 14:00', total_price: 1500000, status: 'pending' },
        { id: 2, name: 'Ni Luh Putri', event_name: 'Resepsi Pernikahan', building: 'Gedung Wanita KTT', date: '2026-12-22', time: '09:00 - 17:00', total_price: 2500000, status: 'approved' },
        { id: 3, name: 'Made Artawan', event_name: 'Festival Kuliner Buleleng', building: 'Wantilan Pelabuhan Tua', date: '2026-12-25', time: '10:00 - 21:00', total_price: 1000000, status: 'pending' },
        { id: 4, name: 'Komang Sri', event_name: 'Lomba Tari Tradisional', building: 'Gedung Kesenian Gde Manik', date: '2026-12-28', time: '08:00 - 15:00', total_price: 2000000, status: 'rejected' },
      ]);

      setBuildingSummary([
        { id: 1, name: 'Sasana Budaya', capacity: 500, status: 'active' },
        { id: 2, name: 'Wantilan Pelabuhan Tua', capacity: 300, status: 'active' },
        { id: 3, name: 'Gedung Kesenian Gde Manik', capacity: 600, status: 'maintenance' },
      ]);
    } finally {
      setInitialLoading(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDashboardData();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Format Rupiah standar Indonesia
  const formatRupiah = (value) => {
    if (!value || isNaN(value)) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Format Tanggal
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Badge Status menyesuaikan palet warna SIREN
  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'disetujui':
        return {
          label: 'Disetujui',
          className: 'bg-[#708D81]/20 text-[#001427] border border-[#708D81]/40',
        };
      case 'pending':
        return {
          label: 'Pending',
          className: 'bg-[#F4D58D]/50 text-[#001427] border border-[#F4D58D]',
        };
      case 'rejected':
      case 'ditolak':
        return {
          label: 'Ditolak',
          className: 'bg-[#BF0603]/15 text-[#8D0801] border border-[#BF0603]/30',
        };
      default:
        return {
          label: status || 'Unknown',
          className: 'bg-gray-100 text-gray-700',
        };
    }
  };

  // Komponen Skeleton Loading
  const SkeletonCard = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          <div className="h-3 bg-gray-200 rounded w-2/5"></div>
        </div>
        <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  );

  // Tampilan Initial Loading
  if (initialLoading) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="flex justify-between items-center">
          <div>
            <div className="h-7 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-64 animate-pulse"></div>
          </div>
          <div className="h-10 bg-gray-200 rounded w-36 animate-pulse"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-44 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-gray-100 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn text-[#001427]">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#001427]">Dashboard Overview</h2>
          <p className="text-sm text-gray-600">
            Ringkasan data reservasi gedung Dinas Kebudayaan dan Pariwisata Kab. Buleleng
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center justify-center px-4 py-2.5 bg-[#BF0603] text-white text-sm font-medium rounded-lg hover:bg-[#8D0801] transition-colors shadow-sm disabled:opacity-50 self-start sm:self-auto"
        >
          <FiRefreshCw className={`mr-2 ${loading ? 'animate-spin' : ''}`} size={16} />
          {loading ? 'Memuat...' : 'Refresh Data'}
        </button>
      </div>

      {/* API Warning Banner */}
      {error && (
        <div className="p-4 bg-[#F4D58D]/30 border border-[#F4D58D] rounded-xl flex items-start">
          <FiAlertCircle className="text-[#BF0603] mt-0.5 mr-3 flex-shrink-0" size={20} />
          <div>
            <h3 className="text-sm font-bold text-[#001427]">Mode Simulasi Data</h3>
            <p className="text-xs text-[#001427]/80 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* 4 Main Stats Cards (Palet SIREN) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Gedung */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Gedung</p>
              <p className="text-3xl font-bold text-[#001427] mt-1">{stats.totalBuildings}</p>
              <div className="flex items-center mt-2">
                <span className={`w-2 h-2 rounded-full mr-1.5 ${apiStatus.buildings === 'success' ? 'bg-[#708D81]' : 'bg-[#F4D58D]'}`}></span>
                <span className="text-xs text-gray-500">Aset terdaftar</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-[#001427] rounded-xl flex items-center justify-center text-[#F4D58D] shadow-sm">
              <FiHome size={22} />
            </div>
          </div>
        </div>

        {/* Reservasi Pending */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Reservasi Pending</p>
              <p className="text-3xl font-bold text-[#001427] mt-1">{stats.pendingReservations}</p>
              <p className="text-xs text-[#8D0801] font-medium mt-2">Menunggu persetujuan</p>
            </div>
            <div className="w-12 h-12 bg-[#F4D58D] rounded-xl flex items-center justify-center text-[#001427] shadow-sm">
              <FiClock size={22} />
            </div>
          </div>
        </div>

        {/* Reservasi Disetujui */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Reservasi Disetujui</p>
              <p className="text-3xl font-bold text-[#001427] mt-1">{stats.approvedReservations}</p>
              <p className="text-xs text-[#708D81] font-semibold mt-2">Jadwal terkonfirmasi</p>
            </div>
            <div className="w-12 h-12 bg-[#708D81] rounded-xl flex items-center justify-center text-white shadow-sm">
              <FiCheckCircle size={22} />
            </div>
          </div>
        </div>

        {/* Reservasi Ditolak */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Reservasi Ditolak</p>
              <p className="text-3xl font-bold text-[#001427] mt-1">{stats.rejectedReservations}</p>
              <p className="text-xs text-gray-500 mt-2">Tidak memenuhi syarat / bentrok</p>
            </div>
            <div className="w-12 h-12 bg-[#BF0603] rounded-xl flex items-center justify-center text-white shadow-sm">
              <FiXCircle size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Ringkasan Pendapatan Retribusi & Total Customer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#001427] text-white rounded-xl shadow-sm p-6 flex items-center justify-between border-l-4 border-[#BF0603]">
          <div>
            <p className="text-sm text-gray-300">Estimasi Pendapatan Retribusi</p>
            <p className="text-2xl lg:text-3xl font-bold text-[#F4D58D] mt-1">
              {formatRupiah(stats.totalRevenue)}
            </p>
            <p className="text-xs text-gray-400 mt-1">Akumulasi dari reservasi yang disetujui</p>
          </div>
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-[#F4D58D]">
            <FiDollarSign size={24} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Total Customer Terdaftar</p>
            <p className="text-2xl lg:text-3xl font-bold text-[#001427] mt-1">
              {stats.totalCustomers.toLocaleString('id-ID')}
            </p>
            <Link to="/admin/customer" className="text-xs text-[#BF0603] hover:text-[#8D0801] font-semibold mt-1 inline-block">
              Lihat semua customer &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 bg-[#708D81]/15 rounded-xl flex items-center justify-center text-[#708D81]">
            <FiUsers size={24} />
          </div>
        </div>
      </div>

      {/* Tabel Reservasi Terbaru */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-[#001427]">Reservasi Terbaru</h3>
            <p className="text-xs text-gray-500">Daftar pengajuan sewa gedung terbaru</p>
          </div>
          <Link
            to="/admin/reservasi"
            className="text-sm font-semibold text-[#BF0603] hover:text-[#8D0801] transition-colors"
          >
            Lihat Semua
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#001427] text-white">
              <tr>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">ID</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">Nama Penyewa</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">Gedung & Acara</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">Jadwal</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">Total Biaya</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">Status</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentReservations.length > 0 ? (
                recentReservations.map((reservation) => {
                  const badge = getStatusBadge(reservation.status);
                  return (
                    <tr key={reservation.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-[#001427]">
                        #{reservation.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#001427]">
                        {reservation.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-[#001427]">{reservation.building}</div>
                        <div className="text-xs text-gray-500">{reservation.event_name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#001427]">{formatDate(reservation.date)}</div>
                        <div className="text-xs text-gray-500">{reservation.time}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-[#001427]">
                        {formatRupiah(reservation.total_price)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${badge.className}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                        <Link
                          to={`/admin/reservasi/${reservation.id}`}
                          className="text-[#001427] hover:text-[#BF0603] underline transition-colors"
                        >
                          Detail
                        </Link>
                        {reservation.status === 'pending' && (
                          <button className="text-[#708D81] hover:text-[#001427] font-semibold transition-colors">
                            Setujui
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center text-gray-400">
                    <FiFileText className="mx-auto h-10 w-10 mb-2" />
                    <p className="text-sm">Belum ada data reservasi</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Status Operasional Gedung & Status Sistem */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-[#001427]">Status Operasional Gedung</h3>
            <Link to="/admin/gedung" className="text-xs font-semibold text-[#BF0603] hover:text-[#8D0801]">
              Kelola Gedung &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {buildingSummary.map((b) => (
              <div key={b.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/70">
                <p className="font-bold text-sm text-[#001427] truncate">{b.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">Kapasitas: {b.capacity || '-'} orang</p>
                <span
                  className={`inline-block mt-3 px-2.5 py-0.5 text-[11px] font-semibold rounded-full ${
                    b.status === 'active'
                      ? 'bg-[#708D81]/20 text-[#001427]'
                      : 'bg-[#F4D58D]/60 text-[#8D0801]'
                  }`}
                >
                  {b.status === 'active' ? 'Aktif / Siap Sewa' : 'Maintenance'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#001427] mb-3">Status Koneksi API</h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center justify-between">
                <span className="text-gray-600 flex items-center">
                  <FiHome className="mr-2 text-[#708D81]" /> API Gedung
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${apiStatus.buildings === 'success' ? 'bg-[#708D81]/20 text-[#001427]' : 'bg-[#F4D58D]/50 text-[#001427]'}`}>
                  {apiStatus.buildings === 'success' ? 'Connected' : 'Fallback'}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-gray-600 flex items-center">
                  <FiCalendar className="mr-2 text-[#708D81]" /> API Reservasi
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${apiStatus.reservations === 'success' ? 'bg-[#708D81]/20 text-[#001427]' : 'bg-[#F4D58D]/50 text-[#001427]'}`}>
                  {apiStatus.reservations === 'success' ? 'Connected' : 'Fallback'}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-gray-600 flex items-center">
                  <FiUsers className="mr-2 text-[#708D81]" /> API Customer
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${apiStatus.customers === 'success' ? 'bg-[#708D81]/20 text-[#001427]' : 'bg-[#F4D58D]/50 text-[#001427]'}`}>
                  {apiStatus.customers === 'success' ? 'Connected' : 'Fallback'}
                </span>
              </li>
            </ul>
          </div>
          <p className="text-[11px] text-gray-400 mt-4 pt-3 border-t border-gray-100">
            SIREN Disbudpar Kab. Buleleng &bull; Realtime Monitor
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;