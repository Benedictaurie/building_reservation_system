// src/pages/frontend/BuildingDetailPage.jsx
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import idLocale from "@fullcalendar/core/locales/id";
import {
  apiConfig,
  getAuthHeaders,
  handleResponse,
} from "../../services/apiConfig";
import { formatRupiah } from "../../utils/formatRupiah";

const BuildingDetailPage = () => {
  // 1. Sesuaikan nama param dengan App.jsx (:slug)
  const { slug } = useParams();

  const [building, setBuilding] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedRateIndex, setSelectedRateIndex] = useState(0);
  const [durationDays, setDurationDays] = useState(1);

  // Jadwal kalender (bisa dihubungkan ke endpoint jadwal gedung nantinya)
  const [events] = useState([
    {
      id: 1,
      title: "Dibooking",
      start: "2026-12-20",
      end: "2026-12-21",
      backgroundColor: "#BF0603",
      borderColor: "#8D0801",
    },
    {
      id: 2,
      title: "Dibooking",
      start: "2026-12-25",
      end: "2026-12-26",
      backgroundColor: "#BF0603",
      borderColor: "#8D0801",
    },
  ]);

  // Default fasilitas & peraturan standar Disbudpar jika backend belum menyimpan kolom tersebut
  const defaultFeatures = [
    {
      name: "Sistem Tata Suara",
      description: "Audio standar gedung untuk acara resmi & kesenian",
    },
    {
      name: "Area Parkir Luas",
      description: "Tersedia area parkir untuk kendaraan tamu dan panitia",
    },
    {
      name: "Ruang Persiapan",
      description: "Ruang transit / persiapan untuk panitia atau pengisi acara",
    },
    {
      name: "Penerangan Memadai",
      description: "Pencahayaan utama ruangan dan area luar gedung",
    },
  ];

  const defaultRules = [
    "Menjaga kebersihan, ketertiban, dan keasrian lingkungan gedung",
    "Dilarang merokok di dalam ruangan utama gedung",
    "Kerusakan fasilitas akibat kelalaian penyewa menjadi tanggung jawab penyewa",
    "Acara wajib selesai sesuai batas waktu yang disetujui pada izin reservasi",
  ];

  useEffect(() => {
    const fetchBuildingDetail = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${apiConfig.baseURL}/buildings/${slug}`, {
          headers: getAuthHeaders(),
        });
        const result = await handleResponse(response);

        if (!result.success || !result.data) {
          throw new Error(result.message || "Gedung tidak ditemukan");
        }

        setBuilding(result.data);
      } catch (err) {
        console.error("Error fetching building detail:", err);
        setError(err.message || "Gagal memuat detail gedung");
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchBuildingDetail();
    }
  }, [slug]);

  const handleDateClick = (info) => {
    setSelectedDate(info.dateStr);
  };

  // Tampilan Loading
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[450px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#BF0603]"></div>
          <p className="mt-4 text-gray-600 font-medium">
            Memuat data gedung...
          </p>
        </div>
      </div>
    );
  }

  // Tampilan Error / Gedung Tidak Ditemukan
  if (error || !building) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-2xl font-bold text-[#001427] mb-2">
            Gedung Tidak Ditemukan
          </h2>
          <p className="text-gray-600 text-sm mb-6">
            {error ||
              "Data gedung yang Anda cari tidak tersedia atau sedang tidak aktif."}
          </p>
          <Link
            to="/"
            className="inline-block bg-[#BF0603] hover:bg-[#8D0801] text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const mainImage =
    building.images && building.images.length > 0
      ? `http://localhost:8000/storage/${building.images[0].image}`
      : "/appimages/singa-ambara-raja-singaraja.jpg";

  const rates = building.rates || [];
  const activeRate = rates[selectedRateIndex] || {
    price: 0,
    category: "commercial",
    note: "Per hari",
  };
  const features =
    building.features?.length > 0 ? building.features : defaultFeatures;
  const rules = building.rules?.length > 0 ? building.rules : defaultRules;

  const formatCategory = (cat) => {
    if (cat === "commercial") return "Komersial / Umum";
    if (cat === "social") return "Sosial / Budaya";
    return "Semua Kategori";
  };

  return (
    <div className="animate-fadeIn text-[#001427]">
      {/* Hero Section */}
      <div className="relative h-96 bg-[#001427]">
        <img
          src={mainImage}
          alt={building.name}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#001427] via-[#001427]/50 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="container mx-auto">
            <span className="inline-block bg-[#F4D58D] text-[#001427] text-xs font-bold px-3 py-1 rounded-full mb-3">
              {building.status === "active"
                ? "Tersedia untuk Reservasi"
                : building.status}
            </span>
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">
              {building.name}
            </h1>
            <p className="text-gray-300 text-sm mb-3">{building.address}</p>
            <div className="flex flex-wrap items-center gap-6 text-white text-sm">
              <span>👥 Kapasitas {building.capacity || "-"} orang</span>
              <span className="text-[#F4D58D] font-semibold">
                💰 Mulai {formatRupiah(activeRate.price)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Galeri Gambar Tambahan jika lebih dari 1 */}
            {building.images && building.images.length > 1 && (
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-[#001427] mb-4">
                  Galeri Gedung
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {building.images.map((img) => (
                    <img
                      key={img.id}
                      src={`http://localhost:8000/storage/${img.image}`}
                      alt={building.name}
                      className="w-full h-32 object-cover rounded-lg border border-gray-200"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-[#001427] mb-4">
                Deskripsi Gedung
              </h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {building.description}
              </p>
            </div>

            {/* Daftar Tarif Sewa */}
            {rates.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold text-[#001427] mb-4">
                  Daftar Tarif Sewa
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {rates.map((rate, idx) => (
                    <div
                      key={rate.id || idx}
                      onClick={() => setSelectedRateIndex(idx)}
                      className={`p-4 rounded-xl border cursor-pointer transition ${
                        selectedRateIndex === idx
                          ? "border-[#BF0603] bg-[#BF0603]/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <span className="text-xs font-semibold uppercase text-[#708D81]">
                        {formatCategory(rate.category)}
                      </span>
                      <p className="text-xl font-bold text-[#001427] mt-1">
                        {formatRupiah(rate.price)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {rate.note || "Tarif per hari"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Features */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-[#001427] mb-4">
                Fasilitas
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {features.map((feature, idx) => (
                  <div key={idx} className="flex items-start space-x-3">
                    <span className="text-[#708D81] font-bold mt-0.5">✓</span>
                    <div>
                      <h4 className="font-semibold text-[#001427]">
                        {feature.name}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rules */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-[#001427] mb-4">
                Peraturan Penggunaan
              </h2>
              <ul className="space-y-2.5">
                {rules.map((rule, idx) => (
                  <li key={idx} className="flex items-start space-x-3">
                    <span className="text-[#BF0603] font-bold">!</span>
                    <span className="text-gray-600 text-sm">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            {/* Calendar */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-[#001427] mb-4">
                Kalender Ketersediaan
              </h3>
              <FullCalendar
                plugins={[dayGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                locale={idLocale}
                events={events}
                dateClick={handleDateClick}
                height="auto"
                eventDisplay="block"
              />
              {selectedDate && (
                <div className="mt-4 p-3 bg-[#F4D58D]/30 border border-[#F4D58D] rounded-lg">
                  <p className="text-sm text-[#001427]">
                    Tanggal dipilih: <strong>{selectedDate}</strong>
                  </p>
                </div>
              )}
            </div>

            {/* Booking Card */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 sticky top-24">
              <div className="mb-4 pb-4 border-b border-gray-100">
                <span className="text-xs text-gray-500 block">
                  Kategori: {formatCategory(activeRate.category)}
                </span>
                <span className="text-3xl font-bold text-[#BF0603]">
                  {formatRupiah(activeRate.price)}
                </span>
                <span className="text-gray-500 text-sm"> / hari</span>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-[#001427] mb-1.5">
                  Tanggal Sewa
                </label>
                <input
                  type="date"
                  value={selectedDate || ""}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427] text-sm"
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>

              <div className="mb-5">
                <label className="block text-sm font-medium text-[#001427] mb-1.5">
                  Jumlah Hari
                </label>
                <input
                  type="number"
                  min="1"
                  value={durationDays}
                  onChange={(e) =>
                    setDurationDays(
                      Math.max(1, parseInt(e.target.value, 10) || 1),
                    )
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427] text-sm"
                />
              </div>

              <Link
                to={`/reservasi/${building.slug || building.id}`}
                state={{
                  selectedDate,
                  durationDays,
                  selectedRate: activeRate,
                }}
                className="block w-full bg-[#BF0603] hover:bg-[#8D0801] text-white text-center py-3 rounded-lg font-semibold transition duration-300 shadow-sm"
              >
                Reservasi Sekarang
              </Link>

              <div className="mt-4 text-center text-xs text-gray-500 space-y-1">
                <p>✓ Verifikasi Akun Terdaftar</p>
                <p>✓ Pembayaran via Virtual Account Bank BPD Bali</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuildingDetailPage;
