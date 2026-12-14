// src/services/buildingService.js
//code untuk mengelola gedung and backend (admin & customer)
import { apiConfig, getAuthHeaders, handleResponse } from './apiConfig';

export const buildingService = {
  // ==========================================
  // PUBLIC / CUSTOMER (Melihat Gedung)
  // ==========================================
  async getAllBuildings() {
    try {
      const response = await fetch(`${apiConfig.baseURL}/buildings`, {
        headers: getAuthHeaders() // Tetap pakai header jika butuh token opsional
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('Building service error:', error);
      return { success: false, message: error.message, data: [] };
    }
  },

  async getBuildingBySlug(slug) {
    const response = await fetch(`${apiConfig.baseURL}/buildings/slug/${slug}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // ==========================================
  // ADMIN (CRUD Gedung)
  // ==========================================
  // GET semua gedung untuk admin
  async getAllBuildingsAdmin() {
    try {
      const response = await fetch(`${apiConfig.baseURL}/admin/buildings`, {
        headers: getAuthHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      return { success: false, message: error.message, data: [] };
    }
  },

  // GET detail gedung untuk admin
  async getBuildingById(id) {
    const response = await fetch(`${apiConfig.baseURL}/admin/buildings/${id}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // CREATE gedung baru
  async createBuilding(buildingData) {
    const formData = new FormData();
    
    // Append basic data
    formData.append('name', buildingData.name);
    formData.append('address', buildingData.address);
    formData.append('description', buildingData.description);
    if (buildingData.capacity) formData.append('capacity', buildingData.capacity);
    if (buildingData.status) formData.append('status', buildingData.status);

    // Append Rates (Array of Objects)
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

    // Append Images
    if (buildingData.images && buildingData.images.length > 0) {
      buildingData.images.forEach((image) => {
        if (image instanceof File) {
          formData.append('image[]', image);
        }
      });
    }

    const response = await fetch(`${apiConfig.baseURL}/admin/buildings`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        // Jangan set Content-Type, biarkan browser mengatur untuk FormData
      },
      body: formData
    });
    return handleResponse(response);
  },

  // UPDATE gedung
  async updateBuilding(id, buildingData) {
    const formData = new FormData();
    
    formData.append('_method', 'PUT'); // Spoofing PUT method untuk FormData
    formData.append('name', buildingData.name);
    formData.append('address', buildingData.address);
    formData.append('description', buildingData.description);
    if (buildingData.capacity) formData.append('capacity', buildingData.capacity);
    if (buildingData.status) formData.append('status', buildingData.status);

    // Append Rates
    if (buildingData.rates && buildingData.rates.length > 0) {
      buildingData.rates.forEach((rate, index) => {
        if (rate.id) formData.append(`rates[${index}][id]`, rate.id); // Sertakan ID rate lama
        formData.append(`rates[${index}][category]`, rate.category);
        formData.append(`rates[${index}][price]`, rate.price);
        if (rate.duration_type) formData.append(`rates[${index}][duration_type]`, rate.duration_type);
        if (rate.note) formData.append(`rates[${index}][note]`, rate.note);
      });
    }

    // Append Images (jika ada gambar baru)
    if (buildingData.images && buildingData.images.length > 0) {
      buildingData.images.forEach((image) => {
        if (image instanceof File) {
          formData.append('image[]', image);
        }
      });
    }

    const response = await fetch(`${apiConfig.baseURL}/admin/buildings/${id}`, {
      method: 'POST', // Tetap POST karena FormData
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
      body: formData
    });
    return handleResponse(response);
  },

  // DELETE gedung
  async deleteBuilding(id) {
    const response = await fetch(`${apiConfig.baseURL}/admin/buildings/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};