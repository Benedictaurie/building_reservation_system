import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import BackendLayout from "../../../layouts/BackendLayout";
import { FiEye, FiSearch, FiRefreshCw } from 'react-icons/fi';
import { formatRupiah } from "../../../utils/formatRupiah";

const ReservationList = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // all, pending, approved, rejected

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch("http://localhost:8000/api/admin/reservations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      
      if (!res.ok || !result.success) throw new Error(result.message || "Gagal mengambil data");
      setReservations(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = reservations.filter(res => {
    const matchSearch = res.event_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        res.building?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === "all" || res.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending': return <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">Pending</span>;
      case 'approved': return <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Disetujui</span>;
      case 'rejected': return <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">Ditolak</span>;
      case 'cancelled': return <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">Dibatalkan</span>;
      default: return null;
    }
  };

  if (loading) return <BackendLayout><div className="text-center py-20"><FiRefreshCw className="animate-spin inline text-blue-500" size={30} /></div></BackendLayout>;

  return (
    <BackendLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Kelola Reservasi</h1>
            <p className="text-gray-600">Verifikasi pengajuan sewa gedung</p>
          </div>
          <button onClick={fetchReservations} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center">
            <FiRefreshCw className="mr-2" /> Refresh
          </button>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-4 rounded">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari nama acara atau gedung..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none"
            />
          </div>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Disetujui</option>
            <option value="rejected">Ditolak</option>
          </select>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Acara</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gedung</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Biaya</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredData.map((res) => (
                <tr key={res.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{res.event_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{res.building?.name || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {new Date(res.event_date).toLocaleDateString('id-ID')} <br/>
                    <span className="text-xs text-gray-400">{res.start_time} - {res.end_time}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{formatRupiah(res.total_price)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(res.status)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <Link to={`/admin/reservations/${res.id}`} className="text-blue-600 hover:text-blue-800 flex items-center">
                      <FiEye className="mr-1" /> Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </BackendLayout>
  );
};

export default ReservationList;