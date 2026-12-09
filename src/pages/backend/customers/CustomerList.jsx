import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import BackendLayout from "../../../layouts/BackendLayout";
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiRefreshCw } from 'react-icons/fi';

const CustomerList = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch("http://localhost:8000/api/admin/customers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Gagal mengambil data customer");
      }
      setCustomers(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus customer ini?')) {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch(`http://localhost:8000/api/admin/customers/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        const result = await res.json();
        if (result.success) {
          fetchCustomers();
        } else {
          alert(result.message || "Gagal menghapus customer");
        }
      } catch (err) {
        alert("Terjadi kesalahan sistem");
      }
    }
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <BackendLayout>
        <div className="flex justify-center items-center h-64">
          <FiRefreshCw className="animate-spin text-blue-500" size={30} />
        </div>
      </BackendLayout>
    );
  }

  return (
    <BackendLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Manajemen Customer</h1>
            <p className="text-gray-600">Kelola data pengguna sistem</p>
          </div>
          <div className="flex space-x-3">
            <button onClick={fetchCustomers} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center">
              <FiRefreshCw className="mr-2" /> Refresh
            </button>
            <Link to="/admin/customers/create" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center">
              <FiPlus className="mr-2" /> Tambah Customer
            </Link>
          </div>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-4 rounded">{error}</div>}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari nama atau email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">No. Telepon</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status Verifikasi</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{customer.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{customer.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{customer.phone_number || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {customer.email_verified_at ? (
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Terverifikasi</span>
                    ) : (
                      <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">Belum Verifikasi</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex space-x-3">
                      <Link to={`/admin/customers/edit/${customer.id}`} className="text-green-600 hover:text-green-800">
                        <FiEdit size={18} />
                      </Link>
                      <button onClick={() => handleDelete(customer.id)} className="text-red-600 hover:text-red-800">
                        <FiTrash2 size={18} />
                      </button>
                    </div>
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

export default CustomerList;