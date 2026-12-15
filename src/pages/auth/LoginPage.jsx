import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiConfig } from '../../services/apiConfig';
import { FcGoogle } from 'react-icons/fc';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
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
      const res = await fetch(`${apiConfig.baseURL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        // Jika akun belum verifikasi, arahkan ke halaman verify
        if (res.status === 403 && result.data?.email_verified === false) {
          navigate('/verify-email', { state: { email: result.data.email } });
          return;
        }
        throw new Error(result.message || 'Login gagal');
      }

      // Simpan ke context
      login(result.data.user, result.data.access_token, result.data.email_verified);

      // Redirect berdasarkan role
      if (result.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // Mengarahkan ke endpoint redirect Google di backend
    window.location.href = `${apiConfig.baseURL}/auth/google/redirect`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#001427]">Masuk ke SIREN</h1>
          <p className="text-gray-500 mt-2">Silakan masuk dengan akun Anda</p>
        </div>

        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <div className="relative">
              <FiMail className="absolute left-3 top-3 text-gray-400" />
              <input
                type="email" name="email" required value={formData.email} onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-[#BF0603]"
                placeholder="email@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-3 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"} name="password" required value={formData.password} onChange={handleChange}
                className="w-full pl-10 pr-10 py-2 border rounded-lg focus:ring-[#BF0603]"
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-gray-400">
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <Link to="/forgot-password" size="sm" className="text-sm text-[#BF0603] hover:underline">Lupa Password?</Link>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-[#BF0603] hover:bg-[#8D0801] text-white py-2.5 rounded-lg font-semibold transition">
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="my-6 flex items-center">
          <div className="flex-1 border-t"></div>
          <span className="px-3 text-sm text-gray-500">atau</span>
          <div className="flex-1 border-t"></div>
        </div>

        <button onClick={handleGoogleLogin} className="w-full flex items-center justify-center gap-2 border border-gray-300 py-2.5 rounded-lg hover:bg-gray-50 transition">
          <FcGoogle size={20} />
          <span className="text-sm font-medium text-gray-700">Masuk dengan Google</span>
        </button>

        <p className="text-center text-sm text-gray-600 mt-6">
          Belum punya akun? <Link to="/register" className="text-[#BF0603] font-semibold hover:underline">Daftar</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;