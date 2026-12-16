import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiCheckCircle, FiXCircle, FiArrowLeft, FiCalendar, FiFileText } from 'react-icons/fi';
import { reservationService } from "../../../services/ReservationService";
import { apiConfig } from '../../../services/apiConfig';
import { formatRupiah } from '../../../utils/formatRupiah';

const ReservationDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const [newDate, setNewDate] = useState('');
  const [isRescheduleMode, setIsRescheduleMode] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const result = await reservationService.getReservationById(id);
      if (!result.success) throw new Error(result.message);

      setReservation(result.data);
      setNewDate(result.data.event_date.split('T')[0]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action) => {
    if (
      !window.confirm(
        `Apakah Anda yakin ingin ${action === 'approve' ? 'menyetujui' : 'menolak'} reservasi ini?`
      )
    )
      return;

    setProcessing(true);
    try {
      const result =
        action === 'approve'
          ? await reservationService.approveReservation(id)
          : await reservationService.rejectReservation(id);

      if (!result.success) throw new Error(result.message);

      alert(`Reservasi berhasil di-${action === 'approve' ? 'setujui' : 'tolak'}!`);
      fetchDetail();
    } catch (err) {
      alert(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleReschedule = async () => {
    setProcessing(true);
    try {
      const result = await reservationService.rescheduleReservation(id, newDate);
      if (!result.success) throw new Error(result.message);

      alert('Jadwal berhasil diubah!');
      setIsRescheduleMode(false);
      fetchDetail();
    } catch (err) {
      alert(err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-600">Memuat detail...</div>;
  if (error || !reservation)
    return <div className="text-[#BF0603] text-center py-20">{error || 'Data tidak ditemukan'}</div>;

  const storageBase = apiConfig.storageURL || 'http://localhost:8000/storage';

  return (
    <div className="max-w-4xl mx-auto text-[#001427]">
      <div className="mb-6 flex items-center">
        <button
          onClick={() => navigate('/admin/reservations')}
          className="mr-4 p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-100 transition"
        >
          <FiArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#001427]">Detail Reservasi</h1>
          <p className="text-sm text-gray-600">ID: #{reservation.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-bold border-b pb-3 mb-4">Informasi Acara</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Nama Acara</p>
                <p className="font-semibold">{reservation.event_name}</p>
              </div>
              <div>
                <p className="text-gray-500">Gedung</p>
                <p className="font-semibold">{reservation.building?.name}</p>
              </div>
              <div>
                <p className="text-gray-500">Tanggal</p>
                <p className="font-semibold">
                  {new Date(reservation.event_date).toLocaleDateString('id-ID', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Waktu & Durasi</p>
                <p className="font-semibold">
                  {reservation.start_time} - {reservation.end_time} ({reservation.duration_days || 1} Hari)
                </p>
              </div>
              <div>
                <p className="text-gray-500">Kategori</p>
                <p className="font-semibold capitalize">{reservation.category}</p>
              </div>
              <div>
                <p className="text-gray-500">Total Biaya</p>
                <p className="font-bold text-[#BF0603] text-lg">
                  {formatRupiah(reservation.total_price)}
                </p>
              </div>
              {reservation.event_description && (
                <div className="col-span-2">
                  <p className="text-gray-500">Deskripsi Acara</p>
                  <p className="font-medium text-gray-700 mt-1">{reservation.event_description}</p>
                </div>
              )}
              {reservation.document && (
                <div className="col-span-2 pt-2 border-t">
                  <p className="text-gray-500 mb-2">Dokumen Surat Permohonan</p>
                  <a
                    href={`${storageBase}/${reservation.document}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-[#001427] text-white text-xs font-semibold rounded-lg hover:bg-[#001427]/90 transition"
                  >
                    <FiFileText className="mr-2" /> Lihat / Unduh Surat Permohonan
                  </a>
                </div>
              )}
            </div>
          </div>

          {isRescheduleMode && (
            <div className="bg-[#F4D58D]/30 p-6 rounded-xl border border-[#F4D58D]">
              <h3 className="font-bold text-[#001427] mb-3 flex items-center">
                <FiCalendar className="mr-2" /> Ubah Jadwal Reservasi
              </h3>
              <div className="flex gap-3">
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="border border-gray-300 bg-white p-2 rounded-lg flex-1 text-sm"
                />
                <button
                  onClick={handleReschedule}
                  disabled={processing}
                  className="bg-[#001427] text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Simpan
                </button>
                <button
                  onClick={() => setIsRescheduleMode(false)}
                  className="bg-gray-300 px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-bold border-b pb-3 mb-4">Status Reservasi</h2>
            <div className="mb-6 text-center">
              {reservation.status === 'pending' && (
                <span className="text-[#001427] bg-[#F4D58D]/60 px-4 py-1.5 rounded-full text-xs font-bold">
                  Menunggu Verifikasi
                </span>
              )}
              {reservation.status === 'approved' && (
                <span className="text-[#001427] bg-[#708D81]/25 px-4 py-1.5 rounded-full text-xs font-bold">
                  Disetujui
                </span>
              )}
              {reservation.status === 'rejected' && (
                <span className="text-[#8D0801] bg-[#BF0603]/15 px-4 py-1.5 rounded-full text-xs font-bold">
                  Ditolak
                </span>
              )}
            </div>

            {reservation.status === 'pending' && (
              <div className="space-y-3">
                <button
                  onClick={() => handleAction('approve')}
                  disabled={processing}
                  className="w-full bg-[#708D81] hover:bg-[#708D81]/90 text-white py-2.5 rounded-lg flex items-center justify-center text-sm font-semibold transition"
                >
                  <FiCheckCircle className="mr-2" /> Setujui & Generate VA
                </button>
                <button
                  onClick={() => handleAction('reject')}
                  disabled={processing}
                  className="w-full bg-[#BF0603] hover:bg-[#8D0801] text-white py-2.5 rounded-lg flex items-center justify-center text-sm font-semibold transition"
                >
                  <FiXCircle className="mr-2" /> Tolak Reservasi
                </button>
              </div>
            )}

            {reservation.status === 'approved' && !isRescheduleMode && (
              <button
                onClick={() => setIsRescheduleMode(true)}
                className="w-full bg-[#001427] hover:bg-[#001427]/90 text-white py-2.5 rounded-lg flex items-center justify-center text-sm font-semibold mt-4 transition"
              >
                <FiCalendar className="mr-2" /> Ubah Jadwal
              </button>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-bold border-b pb-3 mb-4">Data Customer</h2>
            <div className="space-y-2.5 text-sm">
              <p>
                <span className="text-gray-500 block text-xs">Nama</span>
                <span className="font-semibold">{reservation.user?.name || '-'}</span>
              </p>
              <p>
                <span className="text-gray-500 block text-xs">Email</span>
                <span className="font-semibold">{reservation.user?.email || '-'}</span>
              </p>
              <p>
                <span className="text-gray-500 block text-xs">No. HP</span>
                <span className="font-semibold">
                  {reservation.user?.phone || reservation.user?.phone_number || '-'}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservationDetail;