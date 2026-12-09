import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiCheckCircle, FiXCircle, FiArrowLeft, FiCalendar } from "react-icons/fi";
import BackendLayout from "../../../layouts/BackendLayout";
import { formatRupiah } from "../../../utils/formatRupiah";

const ReservationDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  
  // State untuk form ubah jadwal (opsional)
  const [newDate, setNewDate] = useState("");
  const [isRescheduleMode, setIsRescheduleMode] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`http://localhost:8000/api/admin/reservations/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message);
      
      setReservation(result.data);
      setNewDate(result.data.event_date.split('T')[0]); // Format YYYY-MM-DD
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action) => {
    if (!window.confirm(`Apakah Anda yakin ingin ${action === 'approve' ? 'menyetujui' : 'menolak'} reservasi ini?`)) return;
    
    setProcessing(true);
    try {
      const token = localStorage.getItem("access_token");
      const endpoint = action === 'approve' ? 'approve' : 'reject';
      
      const res = await fetch(`http://localhost:8000/api/admin/reservations/${id}/${endpoint}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      
      if (!res.ok || !result.success) throw new Error(result.message);
      
      alert(`Reservasi berhasil di-${action === 'approve' ? 'setujui' : 'tolak'}!`);
      fetchDetail(); // Refresh data
    } catch (err) {
      alert(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleReschedule = async () => {
    setProcessing(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`http://localhost:8000/api/admin/reservations/${id}/reschedule`, {
        method: "PUT",
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ event_date: newDate })
      });
      const result = await res.json();
      
      if (!res.ok || !result.success) throw new Error(result.message);
      
      alert('Jadwal berhasil diubah!');
      setIsRescheduleMode(false);
      fetchDetail();
    } catch (err) {
      alert(err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <BackendLayout><div className="text-center py-20">Loading...</div></BackendLayout>;
  if (error || !reservation) return <BackendLayout><div className="text-red-500 text-center py-20">{error || "Data tidak ditemukan"}</div></BackendLayout>;

  return (
    <BackendLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center">
          <button onClick={() => navigate("/admin/reservations")} className="mr-4 p-2 bg-gray-100 rounded-full hover:bg-gray-200">
            <FiArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Detail Reservasi</h1>
            <p className="text-gray-600">ID: #{reservation.id}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Kolom Kiri: Info Utama */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border">
              <h2 className="text-lg font-bold border-b pb-3 mb-4">Informasi Acara</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Nama Acara</p>
                  <p className="font-medium">{reservation.event_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Gedung</p>
                  <p className="font-medium">{reservation.building?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Tanggal</p>
                  <p className="font-medium">{new Date(reservation.event_date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Waktu</p>
                  <p className="font-medium">{reservation.start_time} - {reservation.end_time}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Kategori</p>
                  <p className="font-medium capitalize">{reservation.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Biaya</p>
                  <p className="font-bold text-blue-600 text-lg">{formatRupiah(reservation.total_price)}</p>
                </div>
              </div>
            </div>

            {/* Form Ubah Jadwal (Tampil jika mode aktif) */}
            {isRescheduleMode && (
              <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200">
                <h3 className="font-bold text-yellow-800 mb-3 flex items-center"><FiCalendar className="mr-2"/> Ubah Jadwal Reservasi</h3>
                <div className="flex gap-3">
                  <input 
                    type="date" 
                    value={newDate} 
                    onChange={(e) => setNewDate(e.target.value)}
                    className="border p-2 rounded-lg flex-1"
                  />
                  <button onClick={handleReschedule} disabled={processing} className="bg-yellow-600 text-white px-4 py-2 rounded-lg">Simpan</button>
                  <button onClick={() => setIsRescheduleMode(false)} className="bg-gray-300 px-4 py-2 rounded-lg">Batal</button>
                </div>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Status & Aksi */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border">
              <h2 className="text-lg font-bold border-b pb-3 mb-4">Status Reservasi</h2>
              <div className="mb-6 text-center">
                {reservation.status === 'pending' && <span className="text-yellow-600 bg-yellow-100 px-4 py-2 rounded-full font-bold">Menunggu Verifikasi</span>}
                {reservation.status === 'approved' && <span className="text-green-600 bg-green-100 px-4 py-2 rounded-full font-bold">Disetujui</span>}
                {reservation.status === 'rejected' && <span className="text-red-600 bg-red-100 px-4 py-2 rounded-full font-bold">Ditolak</span>}
              </div>

              {reservation.status === 'pending' && (
                <div className="space-y-3">
                  <button onClick={() => handleAction('approve')} disabled={processing} className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg flex items-center justify-center font-medium">
                    <FiCheckCircle className="mr-2" /> Setujui & Generate VA
                  </button>
                  <button onClick={() => handleAction('reject')} disabled={processing} className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg flex items-center justify-center font-medium">
                    <FiXCircle className="mr-2" /> Tolak Reservasi
                  </button>
                </div>
              )}

              {reservation.status === 'approved' && !isRescheduleMode && (
                <button onClick={() => setIsRescheduleMode(true)} className="w-full bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-lg flex items-center justify-center font-medium mt-4">
                  <FiCalendar className="mr-2" /> Ubah Jadwal
                </button>
              )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border">
              <h2 className="text-lg font-bold border-b pb-3 mb-4">Data Customer</h2>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-500">Nama:</span> <br/> <span className="font-medium">{reservation.user?.name || '-'}</span></p>
                <p><span className="text-gray-500">Email:</span> <br/> <span className="font-medium">{reservation.user?.email || '-'}</span></p>
                <p><span className="text-gray-500">No. HP:</span> <br/> <span className="font-medium">{reservation.user?.phone_number || '-'}</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </BackendLayout>
  );
};

export default ReservationDetail;