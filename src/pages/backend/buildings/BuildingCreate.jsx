import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiSave, FiX, FiPlus, FiTrash2 } from "react-icons/fi";
import BackendLayout from "../../../layouts/BackendLayout";
import { formatRupiah, onlyNumber } from "../../../utils/formatRupiah";

const BuildingCreate = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    description: "",
    capacity: "",
    status: "active",
  });

  // State khusus untuk Rates (Tarif)
  const [rates, setRates] = useState([
    { category: "commercial", price: "", duration_type: "per_day", note: "" }
  ]);

  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // --- HANDLER UNTUK RATES ---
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
    setRates([...rates, { category: "social", price: "", duration_type: "per_day", note: "" }]);
  };

  const removeRateField = (index) => {
    setRates(rates.filter((_, i) => i !== index));
  };

  const handleFileChange = (e) => {
    setImages([...e.target.files]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("address", formData.address);
      payload.append("description", formData.description);
      payload.append("capacity", formData.capacity);
      payload.append("status", formData.status);

      // Looping array rates untuk dimasukkan ke FormData
      rates.forEach((rate, index) => {
        payload.append(`rates[${index}][category]`, rate.category);
        payload.append(`rates[${index}][price]`, rate.price);
        payload.append(`rates[${index}][duration_type]`, rate.duration_type);
        if (rate.note) payload.append(`rates[${index}][note]`, rate.note);
      });

      // Upload file
      images.forEach((file) => {
        payload.append("image[]", file);
      });

      const response = await fetch("http://localhost:8000/api/admin/buildings", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: payload,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        // Tangkap error validasi dari Laravel
        if (result.data && typeof result.data === 'object') {
          throw new Error(Object.values(result.data).flat().join(", "));
        }
        throw new Error(result.message || "Gagal membuat gedung");
      }

      navigate("/admin/buildings");
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BackendLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Tambah Gedung Baru</h1>
            <p className="text-gray-600">Masukkan detail informasi gedung</p>
          </div>
          <button
            onClick={() => navigate("/admin/buildings")}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center"
          >
            <FiX className="mr-2" /> Batal
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="bg-white shadow p-6 rounded-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-2">Nama Gedung *</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block mb-2">Kapasitas (Orang)</label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block mb-2">Alamat *</label>
                <input
                  type="text"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block mb-2">Deskripsi *</label>
                <textarea
                  name="description"
                  required
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-lg"
                  rows="3"
                />
              </div>
              <div>
                <label className="block mb-2">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="active">Aktif</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>
              <div>
                <label className="block mb-2">Gambar Gedung (Maks 6)</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>

            {/* --- SECTION RATES --- */}
            <div className="border-t pt-4 mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Tarif Sewa (Rates) *</h3>
                <button
                  type="button"
                  onClick={addRateField}
                  className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 flex items-center"
                >
                  <FiPlus className="mr-1"/> Tambah Tarif
                </button>
              </div>
              
              {rates.map((rate, index) => (
                <div key={index} className="flex flex-col md:flex-row gap-3 mb-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Kategori</label>
                    <select
                      value={rate.category}
                      onChange={(e) => handleRateChange(index, "category", e.target.value)}
                      className="w-full border px-2 py-1 rounded text-sm"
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
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Catatan (ex: Per hari)</label>
                    <input
                      type="text"
                      value={rate.note}
                      onChange={(e) => handleRateChange(index, "note", e.target.value)}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </div>
                  {rates.length > 1 && (
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => removeRateField(index)}
                        className="text-red-500 p-2 hover:bg-red-50 rounded"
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
                className="px-6 py-2 border rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center hover:bg-blue-700"
              >
                <FiSave className="mr-2" />
                {loading ? "Menyimpan..." : "Simpan Gedung"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </BackendLayout>
  );
};

export default BuildingCreate;