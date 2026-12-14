// src/hooks/useBuilding.js
import { useState, useCallback } from "react";
import api from "../services/apiConfig";

export const useBuilding = () => {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Ambil semua data gedung (termasuk yang statusnya inactive untuk admin)
  const fetchBuildings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/admin/buildings");
      if (response.data.success) {
        setBuildings(response.data.data);
      } else {
        setError(response.data.message || "Gagal mengambil data gedung");
      }
    } catch (err) {
      console.error("Error fetching admin buildings:", err);
      setError(err.response?.data?.message || err.message);
      setBuildings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Tambah gedung baru
  const createBuilding = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/admin/buildings", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (response.data.success) {
        await fetchBuildings();
        return { success: true, data: response.data.data };
      }
      setError(response.data.message);
      return { success: false, message: response.data.message };
    } catch (err) {
      const errMsg =
        err.response?.data?.message || "Gagal menyimpan data gedung";
      setError(errMsg);
      return {
        success: false,
        message: errMsg,
        errors: err.response?.data?.data,
      };
    } finally {
      setLoading(false);
    }
  };

  // Update gedung berdasarkan ID
  const updateBuilding = async (id, formData) => {
    setLoading(true);
    setError(null);
    try {
      // Laravel membutuhkan _method=PUT jika mengirim FormData berisi file
      formData.append("_method", "PUT");
      const response = await api.post(`/admin/buildings/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (response.data.success) {
        await fetchBuildings();
        return { success: true, data: response.data.data };
      }
      setError(response.data.message);
      return { success: false, message: response.data.message };
    } catch (err) {
      const errMsg =
        err.response?.data?.message || "Gagal memperbarui data gedung";
      setError(errMsg);
      return {
        success: false,
        message: errMsg,
        errors: err.response?.data?.data,
      };
    } finally {
      setLoading(false);
    }
  };

  // Hapus gedung berdasarkan ID
  const deleteBuilding = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.delete(`/admin/buildings/${id}`);
      if (response.data.success) {
        await fetchBuildings();
        return true;
      }
      setError(response.data.message);
      return false;
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus gedung");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  return {
    buildings,
    loading,
    error,
    fetchBuildings,
    createBuilding,
    updateBuilding,
    deleteBuilding,
    clearError,
  };
};
