import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiSave, FiX } from "react-icons/fi";
import BackendLayout from "../../../layouts/BackendLayout";

const CustomerEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [formData, setFormData] = useState({ name: "", email: "", phone_number: "", password: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch(`http://localhost:8000/api/admin/customers/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const result = await res.json();
        if (!res.ok || !result.success) throw new Error("Gagal mengambil data");
        
        setFormData({
          name: result.data.name,
          email: result.data.email,
          phone_number: result.data.phone_number || "",
          password: "" // Kosongkan password
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomer();
  }, [id]);

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const payload = { name: formData.name, email: formData.email, phone_number: formData.phone_number };
      if (formData.password) payload.password = formData.password; // Hanya kirim password jika diisi

      const res = await fetch(`http://localhost:8000/api/admin/customers/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message || "Gagal update customer");
      navigate("/admin/customers");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <BackendLayout><div className="text-center py-20">Loading...</div></BackendLayout>;

  return (
    <BackendLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Edit Customer</h1>
          <button onClick={() => navigate("/admin/customers")} className="bg-gray-500 text-white px-4 py-2 rounded-lg flex items-center">
            <FiX className="mr-2" /> Batal
          </button>
        </div>
        {error && <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">{error}</div>}

        <div className="bg-white shadow p-6 rounded-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-2">Nama Lengkap *</label>
              <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full border px-3 py-2 rounded-lg" />
            </div>
            <div>
              <label className="block mb-2">Email *</label>
              <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full border px-3 py-2 rounded-lg" />
            </div>
            <div>
              <label className="block mb-2">No. Telepon</label>
              <input type="text" name="phone_number" value={formData.phone_number} onChange={handleChange} className="w-full border px-3 py-2 rounded-lg" />
            </div>
            <div>
              <label className="block mb-2">Password Baru (Opsional)</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Biarkan kosong jika tidak ingin ganti" className="w-full border px-3 py-2 rounded-lg" />
            </div>
            <div className="flex justify-end mt-6">
              <button type="submit" disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center">
                <FiSave className="mr-2" /> {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </BackendLayout>
  );
};

export default CustomerEdit;