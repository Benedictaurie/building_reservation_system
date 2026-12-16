// src/pages/backend/buildings/BuildingList.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiSearch,
  FiRefreshCw,
} from "react-icons/fi";
import { useBuilding } from "../../../hooks/useBuilding";
import { apiConfig } from "../../../services/apiConfig";

const BuildingList = () => {
  const {
    buildings,
    loading,
    error,
    fetchBuildings,
    deleteBuilding,
  } = useBuilding();

  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchBuildings();
  }, [fetchBuildings]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus gedung "${name}"?`)) {
      return;
    }

    setDeletingId(id);
    const success = await deleteBuilding(id);
    setDeletingId(null);

    if (!success) {
      alert("Gagal menghapus gedung. Silakan coba lagi.");
    }
  };

  const filteredBuildings = buildings.filter((building) =>
    building.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    building.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case "active":
        return {
          label: "AKTIF",
          className: "bg-[#708D81]/20 text-[#001427] border border-[#708D81]/40",
        };
      case "maintenance":
        return {
          label: "MAINTENANCE",
          className: "bg-[#F4D58D]/60 text-[#8D0801] border border-[#F4D58D]",
        };
      default:
        return {
          label: "NONAKTIF",
          className: "bg-[#BF0603]/15 text-[#8D0801] border border-[#BF0603]/30",
        };
    }
  };

  if (loading && buildings.length === 0) {
    return (
      <div className="flex justify-center items-center h-64 text-[#001427]">
        <div className="flex items-center space-x-2">
          <FiRefreshCw className="animate-spin text-[#BF0603]" size={20} />
          <span className="font-medium">Memuat data gedung...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[#001427]">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#001427]">Data Gedung</h1>
          <p className="text-sm text-gray-600">
            Kelola data gedung dan tarif sewa yang tersedia
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={fetchBuildings}
            disabled={loading}
            className="bg-[#001427] hover:bg-[#001427]/90 text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium transition-colors disabled:opacity-50"
          >
            <FiRefreshCw
              className={`mr-2 ${loading ? "animate-spin" : ""}`}
              size={16}
            />
            Refresh
          </button>
          <Link
            to="/admin/buildings/create"
            className="bg-[#BF0603] hover:bg-[#8D0801] text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium transition-colors shadow-sm"
          >
            <FiPlus className="mr-2" size={18} />
            Tambah Gedung
          </Link>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-[#BF0603]/10 border border-[#BF0603]/30 text-[#8D0801] px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="relative">
          <FiSearch
            className="absolute left-3.5 top-3 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Cari nama gedung atau alamat..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#001427]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#001427] text-white">
              <tr>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">
                  Gambar
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">
                  Nama Gedung
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">
                  Kapasitas
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBuildings.map((building) => {
                const storageBase =
                  apiConfig.storageURL || "http://localhost:8000/storage";
                const mainImage =
                  building.images && building.images.length > 0
                    ? `${storageBase}/${building.images[0].image}`
                    : "https://via.placeholder.com/150?text=No+Image";
                const badge = getStatusBadge(building.status);

                return (
                  <tr
                    key={building.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <img
                        src={mainImage}
                        alt={building.name}
                        className="w-16 h-12 object-cover rounded-lg border border-gray-200"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-[#001427]">
                        {building.name}
                      </div>
                      <div className="text-xs text-gray-500 line-clamp-1">
                        {building.address}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#001427]">
                      {building.capacity ? `${building.capacity} Orang` : "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/admin/buildings/edit/${building.id}`}
                          className="text-[#708D81] hover:text-[#001427] p-2 rounded-lg hover:bg-[#708D81]/15 transition-colors"
                          title="Edit Gedung"
                        >
                          <FiEdit size={18} />
                        </Link>
                        <button
                          onClick={() => handleDelete(building.id, building.name)}
                          disabled={deletingId === building.id}
                          className="text-[#BF0603] hover:text-[#8D0801] p-2 rounded-lg hover:bg-[#BF0603]/10 transition-colors disabled:opacity-50"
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

      {filteredBuildings.length === 0 && !loading && (
        <div className="bg-white rounded-xl border border-gray-200 text-center py-10 text-gray-500 text-sm">
          Tidak ada gedung ditemukan.{" "}
          <Link
            to="/admin/buildings/create"
            className="text-[#BF0603] font-semibold hover:underline"
          >
            Tambah sekarang
          </Link>
        </div>
      )}
    </div>
  );
};

export default BuildingList;