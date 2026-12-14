// src/hooks/useCustomerBuilding.js
// Custom hook untuk mengambil data gedung untuk customer (frontend)
import { useState, useCallback } from 'react';
import api from '../services/api';

export const useCustomerBuilding = () => {
  const [buildings, setBuildings] = useState([]);
  const [building, setBuilding] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Ambil daftar semua gedung aktif untuk ditampilkan di katalog/beranda
  const fetchPublicBuildings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/buildings');
      if (response.data.success) {
        setBuildings(response.data.data);
      } else {
        setError(response.data.message || 'Gagal memuat daftar gedung');
      }
    } catch (err) {
      console.error('Error fetching public buildings:', err);
      setError(err.response?.data?.message || err.message);
      setBuildings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Ambil detail gedung berdasarkan ID
  const fetchBuildingById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/buildings/${id}`);
      if (response.data.success) {
        setBuilding(response.data.data);
        return response.data.data;
      } else {
        setError(response.data.message || 'Gedung tidak ditemukan');
        return null;
      }
    } catch (err) {
      console.error('Error fetching building detail:', err);
      setError(err.response?.data?.message || 'Gedung tidak ditemukan');
      setBuilding(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Ambil detail gedung berdasarkan Slug (opsional jika route frontend pakai slug)
  const fetchBuildingBySlug = useCallback(async (slug) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/buildings/slug/${slug}`);
      if (response.data.success) {
        setBuilding(response.data.data);
        return response.data.data;
      } else {
        setError(response.data.message || 'Gedung tidak ditemukan');
        return null;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Gedung tidak ditemukan');
      setBuilding(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = () => setError(null);

  return {
    buildings,
    building,
    loading,
    error,
    fetchPublicBuildings,
    fetchBuildingById,
    fetchBuildingBySlug,
    clearError
  };
};