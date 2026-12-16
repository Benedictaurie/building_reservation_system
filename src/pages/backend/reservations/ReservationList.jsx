import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiSearch, FiRefreshCw } from 'react-icons/fi';
import { reservationService } from "../../../services/ReservationService";
import { formatRupiah } from '../../../utils/formatRupiah';

const ReservationList = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    setLoading(true);
    setError('');
    const result = await reservationService.getAllReservationsAdmin();
    if (result.success) {
      setReservations(result.data || []);
    } else {
      setError(result.message || 'Gagal mengambil data reservasi');
    }
    setLoading(false);
  };

  const filteredData = reservations.filter((res) => {
    const matchSearch =
      res.event_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.building?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.user?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === 'all' || res.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="bg-[#F4D58D]/60 text-[#001427] text-xs font-semibold px-2.5 py-1 rounded-full">
            Pending
          </span>
        );
      case 'approved':
        return (
          <span className="bg-[#708D81]/20 text-[#001427] text-xs font-semibold px-2.5 py-1 rounded-full">
            Disetujui
          </span>
        );
      case 'rejected':
        return (
          <span className="bg-[#BF0603]/15 text-[#8D0801] text-xs font-semibold px-2.5 py-1 rounded-full">
            Ditolak
          </span>
        );
      case 'cancelled':
        return (
          <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full">
            Dibatalkan
          </span>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <FiRefreshCw className="animate-spin text-[#BF0603]" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[#001427]">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#001427]">Kelola Reservasi</h1>
          <p className="text-sm text-gray-600">Verifikasi pengajuan sewa gedung</p>
        </div>
        <button
          onClick={fetchReservations}
          className="bg-[#001427] hover:bg-[#001427]/90 text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium transition"
        >
          <FiRefreshCw className="mr-2" /> Refresh
        </button>
      </div>

      {error && (
        <div className="bg-[#BF0603]/10 border border-[#BF0603]/30 text-[#8D0801] p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3.5 top-3 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Cari nama acara, gedung, atau pemohon..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#001427]"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#001427]"
        >
          <option value="all">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Disetujui</option>
          <option value="rejected">Ditolak</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#001427] text-white">
              <tr>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase">Pemohon</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase">Nama Acara</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase">Gedung</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase">Tanggal</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase">Total Biaya</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase">Status</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center text-sm text-gray-500">
                    Belum ada data reservasi.
                  </td>
                </tr>
              ) : (
                filteredData.map((res) => (
                  <tr key={res.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-[#001427]">
                      {res.user?.name || 'Customer'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {res.event_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {res.building?.name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(res.event_date).toLocaleDateString('id-ID')} <br />
                      <span className="text-xs text-gray-400">
                        {res.start_time} - {res.end_time}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-[#BF0603]">
                      {formatRupiah(res.total_price)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(res.status)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Link
                        to={`/admin/reservations/${res.id}`}
                        className="text-[#001427] hover:text-[#BF0603] font-medium flex items-center"
                      >
                        <FiEye className="mr-1" /> Detail
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReservationList;