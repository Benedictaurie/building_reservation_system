import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiConfig } from '../../services/apiConfig';
import { FiUser, FiMail, FiLock, FiPhone } from 'react-icons/fi';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '', email: '', phone_number: '', password: '', password_confirmation: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${apiConfig.baseURL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        if (result.data && typeof result.data === 'object') {
          throw new Error(Object.values(result.data).flat().join(', '));
        }
        throw new Error(result.message || 'Registrasi gagal');
      }

      // Arahkan ke verify email dengan membawa email user
      navigate('/verify-email', { state: { email: formData.email } });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#001427]">Daftar Akun</h1>
          <p className="text-gray-500 mt-2">Buat akun untuk mulai melakukan reservasi</p>
        </div>

        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap *</label>
            <div className="relative">
              <FiUser className="absolute left-3 top-3 text-gray-400" />
              <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border rounded-lg" placeholder="Nama Lengkap" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <div className="relative">
              <FiMail className="absolute left-3 top-3 text-gray-400" />
              <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border rounded-lg" placeholder="email@example.com" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">No. Telepon</label>
            <div className="relative">
              <FiPhone className="absolute left-3 top-3 text-gray-400" />
              <input type="text" name="phone_number" value={formData.phone_number} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border rounded-lg" placeholder="08xxxxxxxxxx" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-3 text-gray-400" />
              <input type="password" name="password" required value={formData.password} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border rounded-lg" placeholder="Minimal 8 karakter" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Konfirmasi Password *</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-3 text-gray-400" />
              <input type="password" name="password_confirmation" required value={formData.password_confirmation} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border rounded-lg" placeholder="Ulangi password" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-[#BF0603] hover:bg-[#8D0801] text-white py-2.5 rounded-lg font-semibold transition mt-4">
            {loading ? 'Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Sudah punya akun? <Link to="/login" className="text-[#BF0603] font-semibold hover:underline">Masuk</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;