// src/services/buildingService.js
import { apiConfig, getAuthHeaders, handleResponse } from './apiConfig';

export const buildingService = {
  // ==========================================
  // PUBLIC / CUSTOMER
  // ==========================================
  async getAllBuildings() {
    try {
      const response = await fetch(`${apiConfig.baseURL}/buildings`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Building service error:', error);
      return { success: false, message: error.message, data: [] };
    }
  },

  async getBuildingBySlug(slug) {
    const response = await fetch(`${apiConfig.baseURL}/buildings/${slug}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  // ==========================================
  // ADMIN (CRUD Gedung)
  // ==========================================
  async getAllBuildingsAdmin() {
    const response = await fetch(`${apiConfig.baseURL}/admin/buildings`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  async getBuildingById(id) {
    const response = await fetch(`${apiConfig.baseURL}/admin/buildings/${id}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  async createBuilding(buildingData) {
    const formData = new FormData();

    formData.append('name', buildingData.name);
    formData.append('address', buildingData.address);
    formData.append('description', buildingData.description);
    if (buildingData.capacity) formData.append('capacity', buildingData.capacity);
    if (buildingData.status) formData.append('status', buildingData.status);

    if (buildingData.rates && buildingData.rates.length > 0) {
      buildingData.rates.forEach((rate, index) => {
        formData.append(`rates[${index}][category]`, rate.category);
        formData.append(`rates[${index}][price]`, rate.price);
        if (rate.duration_type) formData.append(`rates[${index}][duration_type]`, rate.duration_type);
        if (rate.note) formData.append(`rates[${index}][note]`, rate.note);
        if (rate.min_hours) formData.append(`rates[${index}][min_hours]`, rate.min_hours);
        if (rate.max_hours) formData.append(`rates[${index}][max_hours]`, rate.max_hours);
      });
    }

    if (buildingData.images && buildingData.images.length > 0) {
      buildingData.images.forEach((image) => {
        if (image instanceof File) {
          formData.append('image[]', image);
        }
      });
    }

    const token = localStorage.getItem('access_token');
    const response = await fetch(`${apiConfig.baseURL}/admin/buildings`, {
      method: 'POST',
      headers: {
        Accept: 'application/json', // Wajib agar Laravel merespons JSON jika validasi gagal
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    return handleResponse(response);
  },

  async updateBuilding(id, buildingData) {
    const formData = new FormData();

    formData.append('_method', 'PUT');
    formData.append('name', buildingData.name);
    formData.append('address', buildingData.address);
    formData.append('description', buildingData.description);
    if (buildingData.capacity) formData.append('capacity', buildingData.capacity);
    if (buildingData.status) formData.append('status', buildingData.status);

    if (buildingData.rates && buildingData.rates.length > 0) {
      buildingData.rates.forEach((rate, index) => {
        if (rate.id) formData.append(`rates[${index}][id]`, rate.id);
        formData.append(`rates[${index}][category]`, rate.category);
        formData.append(`rates[${index}][price]`, rate.price);
        if (rate.duration_type) formData.append(`rates[${index}][duration_type]`, rate.duration_type);
        if (rate.note) formData.append(`rates[${index}][note]`, rate.note);
      });
    }

    if (buildingData.images && buildingData.images.length > 0) {
      buildingData.images.forEach((image) => {
        if (image instanceof File) {
          formData.append('image[]', image);
        }
      });
    }

    const token = localStorage.getItem('access_token');
    const response = await fetch(`${apiConfig.baseURL}/admin/buildings/${id}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json', // Wajib agar Laravel merespons JSON
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    return handleResponse(response);
  },

  async deleteBuilding(id) {
    const response = await fetch(`${apiConfig.baseURL}/admin/buildings/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },
};