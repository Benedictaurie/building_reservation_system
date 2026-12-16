// src/pages/frontend/ReservationSuccessPage.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { formatRupiah } from '../../utils/formatRupiah';

const ReservationSuccessPage = () => {
  const location = useLocation();
  const { buildingName, eventDate, eventName, totalPrice } = location.state || {};

  return (
    <div className="bg-gray-50 min-h-screen py-16 text-[#001427]">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-[#001427] p-8 text-center">
            <div className="inline-block bg-[#708D81] rounded-full p-3 mb-4">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Reservasi Berhasil Diajukan!</h1>
            <p className="text-[#F4D58D] text-sm">
              Permohonan sewa gedung Anda telah tersimpan dan sedang menunggu konfirmasi Admin.
            </p>
          </div>

          <div className="p-8">
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mb-6">
              <h2 className="font-bold text-[#001427] mb-3 border-b pb-2">Detail Pengajuan Reservasi</h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Nama Gedung</span>
                  <span className="font-semibold text-[#001427]">{buildingName || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Nama Acara</span>
                  <span className="font-semibold text-[#001427]">{eventName || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tanggal & Waktu</span>
                  <span className="font-semibold text-[#001427]">{eventDate || '-'}</span>
                </div>
                {totalPrice !== undefined && (
                  <div className="flex justify-between pt-2 border-t">
                    <span className="text-gray-600">Estimasi Biaya</span>
                    <span className="font-bold text-[#BF0603]">{formatRupiah(totalPrice)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-[#F4D58D]/25 border border-[#F4D58D] rounded-xl p-5 mb-6">
              <h2 className="font-bold text-[#001427] mb-2 text-sm">Langkah Selanjutnya:</h2>
              <ul className="space-y-1.5 text-xs text-gray-700">
                <li>✓ Admin Disbudpar akan memeriksa kelengkapan surat permohonan dan ketersediaan jadwal.</li>
                <li>✓ Pantau status persetujuan dan nomor Virtual Account pembayaran melalui menu <strong>Reservasi Saya</strong>.</li>
                <li>✓ Pembayaran dapat dilakukan setelah status reservasi berubah menjadi <strong>Disetujui</strong>.</li>
              </ul>
            </div>

            <div className="space-y-3">
              <Link
                to="/my-reservations"
                className="block w-full bg-[#BF0603] hover:bg-[#8D0801] text-white text-center py-3 rounded-lg font-semibold text-sm transition"
              >
                Lihat Status di Reservasi Saya
              </Link>
              <Link
                to="/"
                className="block w-full border border-gray-300 text-[#001427] hover:bg-gray-50 text-center py-3 rounded-lg font-semibold text-sm transition"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservationSuccessPage;