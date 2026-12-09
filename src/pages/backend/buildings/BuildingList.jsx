import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import BackendLayout from "../../../layouts/BackendLayout";
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiSearch,
  FiRefreshCw,
} from "react-icons/fi";
import { formatRupiah } from "../../../utils/formatRupiah";
import { buildingService } from "../../../services/buildingService";

const BuildingList = () => {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const loadData = async () => {
      const result = await buildingService.getAllBuildingsAdmin();
      if (result.success) {
        setBuildings(result.data);
      } else {
        console.error(result.message);
      }
    };
    loadData();
  }, []);

  const fetchBuildings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token"); // Sesuaikan nama key token Anda
      const res = await fetch("http://localhost:8000/api/admin/buildings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Gagal mengambil data gedung");
      }
      setBuildings(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus gedung ini?")) {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch(
          `http://localhost:8000/api/admin/buildings/${id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        const result = await res.json();
        if (result.success) {
          fetchBuildings(); // Refresh data
        } else {
          alert(result.message || "Gagal menghapus gedung");
        }
      } catch (err) {
        alert("Terjadi kesalahan sistem");
      }
    }
  };

  const filteredBuildings = buildings.filter((building) =>
    building.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return (
      <BackendLayout>
        <div className="flex justify-center items-center h-64">
          <div className="flex items-center space-x-2">
            <FiRefreshCw className="animate-spin" size={20} />
            <span>Loading buildings...</span>
          </div>
        </div>
      </BackendLayout>
    );
  }

  return (
    <BackendLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Data Gedung</h1>
            <p className="text-gray-600">Kelola data gedung yang tersedia</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={fetchBuildings}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
            >
              <FiRefreshCw className="mr-2" size={18} />
              Refresh
            </button>
            <Link
              to="/admin/buildings/create"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
            >
              <FiPlus className="mr-2" size={18} />
              Tambah Gedung
            </Link>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <FiSearch
                className="absolute left-3 top-3 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Cari gedung..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Gambar
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Nama Gedung
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Kapasitas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBuildings.map((building) => {
                  const mainImage =
                    building.images && building.images.length > 0
                      ? `http://localhost:8000/storage/${building.images[0].image}`
                      : "https://via.placeholder.com/150";

                  return (
                    <tr key={building.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <img
                          src={mainImage}
                          alt={building.name}
                          className="w-16 h-12 object-cover rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {building.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {building.address}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {building.capacity ? `${building.capacity} Orang` : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                          ${
                            building.status === "active"
                              ? "bg-green-100 text-green-800"
                              : building.status === "maintenance"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {building.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <Link
                            to={`/admin/buildings/edit/${building.id}`}
                            className="text-green-600 hover:text-green-900 p-2 rounded-lg hover:bg-green-50 transition-colors"
                            title="Edit Gedung"
                          >
                            <FiEdit size={18} />
                          </Link>
                          <button
                            onClick={() => handleDelete(building.id)}
                            className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors"
                            title="Hapus Gedung"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {filteredBuildings.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Tidak ada gedung ditemukan.{" "}
            <Link
              to="/admin/buildings/create"
              className="text-blue-600 hover:underline"
            >
              Tambah sekarang
            </Link>
          </div>
        )}
      </div>
    </BackendLayout>
  );
};

export default BuildingList;
