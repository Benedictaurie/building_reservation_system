import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiConfig } from '../../services/apiConfig';

const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  
  // Ambil email dari state navigasi sebelumnya
  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await fetch(`${apiConfig.baseURL}/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, otp }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || 'Verifikasi gagal');
      }

      // Jika sukses, data.user dan access_token dikembalikan oleh backend
      login(result.data.user, result.data.access_token, true);
      
      setMessage('Email berhasil diverifikasi! Mengalihkan...');
      setTimeout(() => {
        navigate('/');
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return setError('Email tidak ditemukan. Silakan daftar ulang.');
    setResending(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${apiConfig.baseURL}/resend-verification-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);
      setMessage('Kode OTP baru telah dikirim ke email Anda.');
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <h1 className="text-2xl font-bold text-[#001427] mb-2">Verifikasi Email</h1>
        <p className="text-gray-600 text-sm mb-6">
          Masukkan 6 digit kode OTP yang telah dikirim ke <br/>
          <span className="font-semibold text-black">{email || 'email Anda'}</span>
        </p>

        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}
        {message && <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg text-sm">{message}</div>}

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="text"
            maxLength="6"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // Hanya angka
            className="w-full text-center text-3xl tracking-widest border-2 border-gray-300 rounded-lg py-3 focus:border-[#BF0603] focus:outline-none"
            placeholder="000000"
            required
          />
          <button type="submit" disabled={loading} className="w-full bg-[#BF0603] hover:bg-[#8D0801] text-white py-2.5 rounded-lg font-semibold transition">
            {loading ? 'Memverifikasi...' : 'Verifikasi Sekarang'}
          </button>
        </form>

        <div className="mt-6 text-sm text-gray-600">
          Tidak menerima kode?{' '}
          <button onClick={handleResend} disabled={resending} className="text-[#BF0603] font-semibold hover:underline disabled:opacity-50">
            {resending ? 'Mengirim ulang...' : 'Kirim Ulang OTP'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;