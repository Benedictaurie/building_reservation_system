// src/pages/backend/buildings/BuildingCreate.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiSave, FiX, FiPlus, FiTrash2 } from "react-icons/fi";
import { useBuilding } from "../../../hooks/useBuilding";
import { formatRupiah, onlyNumber } from "../../../utils/formatRupiah";

const BuildingCreate = () => {
  const navigate = useNavigate();
  const { createBuilding, loading, error, clearError } = useBuilding();

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    description: "",
    capacity: "",
    status: "active",
  });

  const [rates, setRates] = useState([
    { category: "commercial", price: "", duration_type: "per_day", note: "" },
  ]);

  const [images, setImages] = useState([]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleRateChange = (index, field, value) => {
    const newRates = [...rates];
    newRates[index][field] = value;
    setRates(newRates);
  };

  const handlePriceChange = (index, e) => {
    const rawValue = onlyNumber(e.target.value);
    handleRateChange(index, "price", rawValue);
  };

  const addRateField = () => {
    setRates([
      ...rates,
      { category: "social", price: "", duration_type: "per_day", note: "" },
    ]);
  };

  const removeRateField = (index) => {
    setRates(rates.filter((_, i) => i !== index));
  };

  const handleFileChange = (e) => {
    setImages([...e.target.files]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();

    const result = await createBuilding({
      ...formData,
      rates,
      images,
    });

    if (result.success) {
      navigate("/admin/buildings");
    }
  };

  return (
    <div className="max-w-4xl mx-auto text-[#001427]">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#001427]">Tambah Gedung Baru</h1>
          <p className="text-sm text-gray-600">Masukkan detail informasi gedung</p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/admin/buildings")}
          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium transition"
        >
          <FiX className="mr-2" /> Batal
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-[#BF0603]/10 border border-[#BF0603]/30 text-[#8D0801] rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm border border-gray-200 p-6 rounded-xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Nama Gedung *</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Kapasitas (Orang)</label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Alamat *</label>
              <input
                type="text"
                name="address"
                required
                value={formData.address}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Deskripsi *</label>
              <textarea
                name="description"
                required
                value={formData.description}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                rows="3"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
              >
                <option value="active">Aktif</option>
                <option value="maintenance">Maintenance</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Gambar Gedung (Maks 6)</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
              />
            </div>
          </div>

          {/* --- SECTION RATES --- */}
          <div className="border-t pt-4 mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#001427]">Tarif Sewa (Rates) *</h3>
              <button
                type="button"
                onClick={addRateField}
                className="text-sm bg-[#F4D58D]/50 text-[#001427] font-semibold px-3 py-1.5 rounded-lg hover:bg-[#F4D58D] flex items-center transition"
              >
                <FiPlus className="mr-1" /> Tambah Tarif
              </button>
            </div>

            {rates.map((rate, index) => (
              <div
                key={index}
                className="flex flex-col md:flex-row gap-3 mb-3 bg-gray-50 p-4 rounded-lg border border-gray-200"
              >
                <div className="flex-1">
                  <label className="block text-xs text-gray-500 mb-1">Kategori</label>
                  <select
                    value={rate.category}
                    onChange={(e) => handleRateChange(index, "category", e.target.value)}
                    className="w-full border border-gray-300 bg-white px-2.5 py-1.5 rounded text-sm"
                  >
                    <option value="commercial">Komersial</option>
                    <option value="social">Sosial</option>
                    <option value="all">Semua Kategori</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-xs text-gray-500 mb-1">Harga (Rp)</label>
                  <input
                    type="text"
                    value={formatRupiah(rate.price)}
                    onChange={(e) => handlePriceChange(index, e)}
                    required
                    className="w-full border border-gray-300 bg-white px-2.5 py-1.5 rounded text-sm"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs text-gray-500 mb-1">Catatan (ex: Per hari)</label>
                  <input
                    type="text"
                    value={rate.note}
                    onChange={(e) => handleRateChange(index, "note", e.target.value)}
                    className="w-full border border-gray-300 bg-white px-2.5 py-1.5 rounded text-sm"
                  />
                </div>
                {rates.length > 1 && (
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => removeRateField(index)}
                      className="text-[#BF0603] p-2 hover:bg-[#BF0603]/10 rounded transition"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 mt-8">
            <button
              type="button"
              onClick={() => navigate("/admin/buildings")}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-[#BF0603] text-white px-6 py-2 rounded-lg flex items-center hover:bg-[#8D0801] text-sm font-medium transition disabled:opacity-50"
            >
              <FiSave className="mr-2" />
              {loading ? "Menyimpan..." : "Simpan Gedung"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BuildingCreate;