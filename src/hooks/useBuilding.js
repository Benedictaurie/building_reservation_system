// src/hooks/useBuilding.js
import { useState, useCallback } from 'react';
import { buildingService } from '../services/buildingService';

export const useBuilding = () => {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchBuildings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await buildingService.getAllBuildingsAdmin();
      if (result.success) {
        setBuildings(result.data);
      } else {
        setError(result.message || 'Gagal mengambil data gedung');
      }
    } catch (err) {
      console.error('Error fetching admin buildings:', err);
      setError(err.message);
      setBuildings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const createBuilding = async (buildingData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await buildingService.createBuilding(buildingData);
      if (result.success) {
        await fetchBuildings();
        return { success: true, data: result.data };
      }
      setError(result.message);
      return { success: false, message: result.message };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  const updateBuilding = async (id, buildingData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await buildingService.updateBuilding(id, buildingData);
      if (result.success) {
        await fetchBuildings();
        return { success: true, data: result.data };
      }
      setError(result.message);
      return { success: false, message: result.message };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  const deleteBuilding = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const result = await buildingService.deleteBuilding(id);
      if (result.success) {
        await fetchBuildings();
        return true;
      }
      setError(result.message);
      return false;
    } catch (err) {
      setError(err.message);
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