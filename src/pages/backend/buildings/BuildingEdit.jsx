import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiSave, FiX, FiPlus, FiTrash2 } from "react-icons/fi";
import BackendLayout from "../../../layouts/BackendLayout";
import { formatRupiah, onlyNumber } from "../../../utils/formatRupiah";

const BuildingEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    description: "",
    capacity: "",
    status: "active",
  });

  const [rates, setRates] = useState([]);
  const [images, setImages] = useState([]); // Gambar baru
  const [existingImages, setExistingImages] = useState([]); // Gambar lama
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBuildingDetail();
  }, [id]);

  const fetchBuildingDetail = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`http://localhost:8000/api/admin/buildings/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await res.json();
      if (!res.ok || !result.success) throw new Error("Gagal mengambil data gedung");

      const building = result.data;
      setFormData({
        name: building.name,
        address: building.address,
        description: building.description,
        capacity: building.capacity || "",
        status: building.status,
      });

      // Format ulang array rates dari backend
      setRates(building.rates.length > 0 ? building.rates : [
        { category: "commercial", price: "", duration_type: "per_day", note: "" }
      ]);
      
      setExistingImages(building.images || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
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
    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const payload = new FormData();
      
      // Spoof PUT method
      payload.append("_method", "PUT"); 
      
      payload.append("name", formData.name);
      payload.append("address", formData.address);
      payload.append("description", formData.description);
      payload.append("capacity", formData.capacity);
      payload.append("status", formData.status);

      rates.forEach((rate, index) => {
        // Sertakan ID rates jika ada (untuk update)
        if (rate.id) payload.append(`rates[${index}][id]`, rate.id);
        
        payload.append(`rates[${index}][category]`, rate.category);
        payload.append(`rates[${index}][price]`, rate.price);
        payload.append(`rates[${index}][duration_type]`, rate.duration_type || "per_day");
        if (rate.note) payload.append(`rates[${index}][note]`, rate.note);
      });

      images.forEach((file) => {
        payload.append("image[]", file);
      });

      const res = await fetch(`http://localhost:8000/api/admin/buildings/${id}`, {
        method: "POST", // Pakai POST karena FormData tidak mendukung PUT langsung dengan file
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
         if (result.data && typeof result.data === 'object') {
          throw new Error(Object.values(result.data).flat().join(", "));
        }
        throw new Error(result.message || "Gagal update gedung");
      }

      navigate("/admin/buildings");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <BackendLayout><div className="text-center py-20">Loading...</div></BackendLayout>;

  return (
    <BackendLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Edit Gedung</h1>
            <p className="text-gray-600">Perbarui informasi gedung</p>
          </div>
          <button onClick={() => navigate("/admin/buildings")} className="bg-gray-500 text-white px-4 py-2 rounded-lg flex items-center">
            <FiX className="mr-2" /> Batal
          </button>
        </div>

        {error && <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">{error}</div>}

        <div className="bg-white shadow p-6 rounded-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-2">Nama Gedung *</label>
                <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full border px-3 py-2 rounded-lg" />
              </div>
              <div>
                <label className="block mb-2">Kapasitas (Orang)</label>
                <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} className="w-full border px-3 py-2 rounded-lg" />
              </div>
              <div className="md:col-span-2">
                <label className="block mb-2">Alamat *</label>
                <input type="text" name="address" required value={formData.address} onChange={handleChange} className="w-full border px-3 py-2 rounded-lg" />
              </div>
              <div className="md:col-span-2">
                <label className="block mb-2">Deskripsi *</label>
                <textarea name="description" required value={formData.description} onChange={handleChange} rows="3" className="w-full border px-3 py-2 rounded-lg" />
              </div>
              <div>
                <label className="block mb-2">Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className="w-full border px-3 py-2 rounded-lg">
                  <option value="active">Aktif</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>
              <div>
                <label className="block mb-2">Ganti Gambar (Opsional)</label>
                <input type="file" multiple accept="image/*" onChange={handleFileChange} className="w-full border px-3 py-2 rounded-lg" />
                <p className="text-xs text-gray-500 mt-1">*Biarkan kosong jika tidak ingin mengubah gambar</p>
              </div>
            </div>

            {/* EXISTING IMAGES */}
            {existingImages.length > 0 && !images.length && (
              <div>
                <label className="block mb-2 text-sm text-gray-600">Gambar Saat Ini:</label>
                <div className="flex gap-3">
                  {existingImages.map((img) => (
                    <img key={img.id} src={`http://localhost:8000/storage/${img.image}`} alt="building" className="w-24 h-24 object-cover rounded border" />
                  ))}
                </div>
              </div>
            )}

            {/* SECTION RATES */}
            <div className="border-t pt-4 mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Tarif Sewa (Rates) *</h3>
                <button type="button" onClick={addRateField} className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 flex items-center">
                  <FiPlus className="mr-1"/> Tambah Tarif
                </button>
              </div>
              
              {rates.map((rate, index) => (
                <div key={index} className="flex flex-col md:flex-row gap-3 mb-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Kategori</label>
                    <select value={rate.category} onChange={(e) => handleRateChange(index, "category", e.target.value)} className="w-full border px-2 py-1 rounded text-sm">
                      <option value="commercial">Komersial</option>
                      <option value="social">Sosial</option>
                      <option value="all">Semua</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Harga (Rp)</label>
                    <input type="text" value={formatRupiah(rate.price)} onChange={(e) => handlePriceChange(index, e)} required className="w-full border px-2 py-1 rounded text-sm" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Catatan</label>
                    <input type="text" value={rate.note || ''} onChange={(e) => handleRateChange(index, "note", e.target.value)} className="w-full border px-2 py-1 rounded text-sm" />
                  </div>
                  {rates.length > 1 && (
                    <div className="flex items-end">
                      <button type="button" onClick={() => removeRateField(index)} className="text-red-500 p-2 hover:bg-red-50 rounded">
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button type="button" onClick={() => navigate("/admin/buildings")} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Batal</button>
              <button type="submit" disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center hover:bg-blue-700">
                <FiSave className="mr-2" />
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </BackendLayout>
  );
};

export default BuildingEdit;