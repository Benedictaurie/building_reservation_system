// src/pages/frontend/HomePage.jsx
import React from "react";
import { Link } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import idLocale from "@fullcalendar/core/locales/id";
import { useHomePageData } from "../../hooks/useHomePageData";
import { formatRupiah } from "../../utils/formatRupiah";

const HomePage = () => {
  // Panggil custom hook
  const { buildings, events, loading, error, refetch } = useHomePageData();

  // Fallback jadwal dummy jika API kalender belum diisi data
  const calendarEvents =
    events.length > 0
      ? events
      : [
          {
            id: 1,
            title: "Sasana Budaya - Dibooking",
            start: "2026-12-20",
            end: "2026-12-21",
            backgroundColor: "#BF0603",
            borderColor: "#8D0801",
          },
          {
            id: 2,
            title: "Wantilan Pelabuhan Tua - Dibooking",
            start: "2026-12-25",
            end: "2026-12-26",
            backgroundColor: "#BF0603",
            borderColor: "#8D0801",
          },
        ];

  const scrollToBuildings = () => {
    const element = document.getElementById("gedung");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Helper untuk mengambil harga termurah dari array rates
  const getStartingPrice = (rates) => {
    if (!rates || rates.length === 0) return 0;
    return Math.min(...rates.map((rate) => parseFloat(rate.price)));
  };

  // Komponen Skeleton Card saat loading
  const BuildingSkeleton = () => (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 animate-pulse">
      <div className="h-56 bg-gray-200 w-full"></div>
      <div className="p-6 space-y-3">
        <div className="flex justify-between items-center">
          <div className="h-6 bg-gray-200 rounded w-1/2"></div>
          <div className="h-5 bg-gray-200 rounded w-20"></div>
        </div>
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="flex justify-between items-center pt-4">
          <div className="space-y-1">
            <div className="h-3 bg-gray-200 rounded w-16"></div>
            <div className="h-6 bg-gray-200 rounded w-28"></div>
          </div>
          <div className="h-9 bg-gray-200 rounded-lg w-24"></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="animate-fadeIn">
      {/* Hero Section */}
      <section
        className="relative h-[600px] bg-cover bg-center"
        style={{
          backgroundImage: "url('appimages/singa-ambara-raja-singaraja.jpg')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#001427]/90 via-[#001427]/70 to-transparent"></div>
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl text-white">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              Sistem Informasi Reservasi Gedung
            </h1>
            <p className="text-xl mb-6 text-[#F4D58D]">
              Dinas Kebudayaan dan Pariwisata Kabupaten Buleleng
            </p>
            <p className="text-lg mb-8 text-gray-200">
              Sewa gedung untuk berbagai acara dengan mudah, cepat, dan
              transparan.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={scrollToBuildings}
                className="bg-[#BF0603] hover:bg-[#8D0801] text-white px-8 py-3 rounded-lg font-semibold transition duration-300 shadow-lg"
              >
                Lihat Gedung
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Buildings Section */}
      <section id="gedung" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#001427] mb-3">
              Daftar Gedung
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Pilih gedung fasilitas milik Dinas Kebudayaan dan Pariwisata Kabupaten Buleleng sesuai kebutuhan acara Anda.
            </p>
          </div>

          {/* Tampilan Error jika API gagal */}
          {error && (
            <div className="max-w-lg mx-auto mb-8 p-4 bg-[#BF0603]/10 border border-[#BF0603]/30 rounded-xl text-center">
              <p className="text-[#8D0801] text-sm font-medium mb-3">{error}</p>
              <button
                onClick={refetch}
                className="px-4 py-2 bg-[#BF0603] hover:bg-[#8D0801] text-white text-xs font-semibold rounded-lg transition"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <BuildingSkeleton key={n} />
              ))}
            </div>
          ) : buildings.length === 0 && !error ? (
            <div className="text-center py-12 text-gray-500">
              Belum ada data gedung yang tersedia saat ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {buildings.map((building) => {
                const mainImage =
                  building.images && building.images.length > 0
                    ? `http://localhost:8000/storage/${building.images[0].image}`
                    : "appimages/singa-ambara-raja-singaraja.jpg";

                const startPrice = getStartingPrice(building.rates);

                return (
                  <div
                    key={building.id}
                    className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition duration-300"
                  >
                    <div className="h-56 overflow-hidden">
                      <img
                        src={mainImage}
                        alt={building.name}
                        className="w-full h-full object-cover hover:scale-110 transition duration-500"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-3 gap-2">
                        <h3 className="text-xl font-bold text-[#001427]">
                          {building.name}
                        </h3>
                        <span className="bg-[#F4D58D]/40 text-[#001427] text-xs font-semibold px-2.5 py-1 rounded whitespace-nowrap">
                          Kapasitas {building.capacity}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-4 line-clamp-2 text-sm">
                        {building.description}
                      </p>

                      <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                        <div>
                          <span className="text-xs text-gray-500 block">
                            Mulai dari
                          </span>
                          <span className="text-lg font-bold text-[#BF0603]">
                            {formatRupiah(startPrice)}
                          </span>
                        </div>
                        <Link
                          to={`/gedung/${building.slug || building.id}`}
                          className="bg-[#BF0603] hover:bg-[#8D0801] text-white px-4 py-2 rounded-lg text-sm font-medium transition duration-200"
                        >
                          Lihat Detail
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Kalender Ketersediaan Gedung */}
      <section id="kalender" className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-[#001427] mb-3">
              Kalender Ketersediaan
            </h2>
            <p className="text-gray-600">
              Cek tanggal yang sudah terisi sebelum mengajukan reservasi gedung.
            </p>
          </div>
          <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-gray-200">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              locale={idLocale}
              events={calendarEvents}
              height="auto"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;