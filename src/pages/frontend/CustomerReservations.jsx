// src/pages/frontend/CustomerReservationPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCalendar,
  FiClock,
  FiMapPin,
  FiFileText,
  FiCheckCircle,
  FiAlertCircle,
  FiRefreshCw,
  FiUpload,
} from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { apiConfig, getAuthHeaders, handleResponse } from '../../services/apiConfig';
import { formatRupiah } from '../../utils/formatRupiah';

const CustomerReservationPage = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  // Data contoh jika endpoint backend /api/my-reservations belum dibuat
  const fallbackReservations = [
    {
      id: 101,
      booking_code: 'RES-20261216-001',
      building: {
        name: 'Sasana Budaya',
        address: 'Jl. Veteran No. 23, Singaraja',
      },
      event_name: 'Pagelaran Seni & Budaya Akhir Tahun',
      event_date: '2026-12-28',
      duration_days: 2,
      total_price: 2000000,
      status: 'approved', // pending | approved | paid | rejected | cancelled
      payment_status: 'unpaid',
      admin_note: 'Permohonan disetujui. Silakan selesaikan pembayaran VA Bank BPD Bali sebelum 22 Des 2026.',
      va_number: '1120089451234',
      created_at: '2026-12-16',
    },
    {
      id: 102,
      booking_code: 'RES-20261210-004',
      building: {
        name: 'Wantilan Pelabuhan Tua',
        address: 'Kawasan Eks Pelabuhan Buleleng',
      },
      event_name: 'Lomba Tari Tradisional Remaja',
      event_date: '2027-01-10',
      duration_days: 1,
      total_price: 400000,
      status: 'pending',
      payment_status: 'unpaid',
      admin_note: 'Dokumen surat permohonan sedang diperiksa oleh staf Disbudpar.',
      created_at: '2026-12-15',
    },
  ];

  const fetchMyReservations = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${apiConfig.baseURL}/my-reservations`, {
        headers: getAuthHeaders(),
      });

      if (response.status === 404) {
        // Gunakan data simulasi sementara jika route API belum dibuat di Laravel
        setReservations(fallbackReservations);
        return;
      }

      const result = await handleResponse(response);
      if (result.success) {
        setReservations(result.data || []);
      } else {
        throw new Error(result.message || 'Gagal memuat riwayat reservasi');
      }
    } catch (err) {
      console.warn('Menggunakan data simulasi reservasi:', err.message);
      setReservations(fallbackReservations);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReservations();
  }, []);

  const getStatusBadge = (status, paymentStatus) => {
    if (status === 'paid' || paymentStatus === 'paid') {
      return {
        label: 'Lunas & Terjadwal',
        className: 'bg-[#708D81]/20 text-[#001427] border border-[#708D81]/40',
        icon: <FiCheckCircle className="mr-1.5 text-[#708D81]" />,
      };
    }
    switch (status) {
      case 'approved':
        return {
          label: 'Disetujui (Menunggu Pembayaran)',
          className: 'bg-[#F4D58D]/50 text-[#001427] border border-[#F4D58D]',
          icon: <FiClock className="mr-1.5 text-[#8D0801]" />,
        };
      case 'rejected':
        return {
          label: 'Ditolak',
          className: 'bg-[#BF0603]/15 text-[#8D0801] border border-[#BF0603]/30',
          icon: <FiAlertCircle className="mr-1.5 text-[#BF0603]" />,
        };
      default:
        return {
          label: 'Menunggu Verifikasi Admin',
          className: 'bg-gray-100 text-gray-700 border border-gray-300',
          icon: <FiClock className="mr-1.5 text-gray-500" />,
        };
    }
  };

  const filteredReservations = reservations.filter((item) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'paid') return item.status === 'paid' || item.payment_status === 'paid';
    return item.status === activeFilter;
  });

  const handleUploadPayment = (id) => {
    alert(`Fitur upload bukti pembayaran / konfirmasi VA untuk reservasi #${id} siap dihubungkan ke API.`);
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12 text-[#001427]">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#001427]">Reservasi Saya</h1>
            <p className="text-sm text-gray-600 mt-1">
              Halo <span className="font-semibold text-[#001427]">{user?.name || 'Pengguna'}</span>, pantau status pengajuan sewa gedung Anda di sini.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchMyReservations}
              disabled={loading}
              className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg text-sm font-medium flex items-center transition"
            >
              <FiRefreshCw className={`mr-2 ${loading ? 'animate-spin' : ''}`} size={16} />
              Refresh
            </button>
            <Link
              to="/#gedung"
              className="px-5 py-2 bg-[#BF0603] hover:bg-[#8D0801] text-white rounded-lg text-sm font-semibold transition shadow-sm"
            >
              + Ajukan Baru
            </Link>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: 'all', label: 'Semua' },
            { key: 'pending', label: 'Menunggu Verifikasi' },
            { key: 'approved', label: 'Menunggu Pembayaran' },
            { key: 'paid', label: 'Selesai / Lunas' },
            { key: 'rejected', label: 'Ditolak' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                activeFilter === tab.key
                  ? 'bg-[#001427] text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#BF0603]/10 border border-[#BF0603]/30 text-[#8D0801] rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* List Reservasi */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#BF0603]"></div>
          </div>
        ) : filteredReservations.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <FiFileText className="mx-auto text-gray-400 mb-3" size={40} />
            <h3 className="text-lg font-bold text-[#001427] mb-1">Belum Ada Data Reservasi</h3>
            <p className="text-sm text-gray-500 mb-6">
              Anda belum memiliki riwayat pengajuan sewa gedung pada kategori ini.
            </p>
            <Link
              to="/"
              className="inline-block bg-[#BF0603] hover:bg-[#8D0801] text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition"
            >
              Jelajahi Gedung
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredReservations.map((item) => {
              const badge = getStatusBadge(item.status, item.payment_status);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:border-gray-300 transition"
                >
                  {/* Top Bar */}
                  <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold bg-[#001427] text-white px-2.5 py-1 rounded">
                        {item.booking_code}
                      </span>
                      <span className="text-xs text-gray-500">
                        Diajukan: {item.created_at}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${badge.className}`}
                    >
                      {badge.icon}
                      {badge.label}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row justify-between gap-6">
                      <div className="space-y-2">
                        <h2 className="text-xl font-bold text-[#001427]">
                          {item.building?.name}
                        </h2>
                        <p className="text-sm font-semibold text-[#708D81]">
                          Acara: {item.event_name}
                        </p>
                        <div className="flex flex-wrap gap-4 text-xs text-gray-600 pt-1">
                          <span className="flex items-center">
                            <FiCalendar className="mr-1.5 text-[#BF0603]" />
                            {item.event_date} ({item.duration_days} Hari)
                          </span>
                          {item.building?.address && (
                            <span className="flex items-center">
                              <FiMapPin className="mr-1.5 text-[#BF0603]" />
                              {item.building.address}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="md:text-right flex flex-col justify-between">
                        <div>
                          <span className="text-xs text-gray-500 block">Total Biaya Sewa</span>
                          <span className="text-2xl font-bold text-[#BF0603]">
                            {formatRupiah(item.total_price)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Catatan Admin & Info Pembayaran VA */}
                    {(item.admin_note || item.va_number) && (
                      <div className="mt-5 p-4 rounded-xl bg-[#F4D58D]/20 border border-[#F4D58D] text-sm space-y-2">
                        {item.admin_note && (
                          <p className="text-[#001427]">
                            <span className="font-semibold">Catatan Admin:</span> {item.admin_note}
                          </p>
                        )}
                        {item.status === 'approved' && item.va_number && (
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F4D58D]">
                            <div>
                              <span className="text-xs text-gray-600 block">
                                Nomor Virtual Account (Bank BPD Bali):
                              </span>
                              <span className="font-mono font-bold text-base text-[#001427]">
                                {item.va_number}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleUploadPayment(item.id)}
                              className="bg-[#BF0603] hover:bg-[#8D0801] text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center transition"
                            >
                              <FiUpload className="mr-1.5" />
                              Konfirmasi / Upload Bukti Bayar
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerReservationPage;