// src/services/reservationService.js
//code untuk mengelola reservasi and backend (admin & customer)
import { apiConfig, getAuthHeaders, handleResponse } from './apiConfig';

export const reservationService = {
  // ==========================================
  // CUSTOMER / PUBLIC
  // ==========================================
  
  // GET kalender event (tanggal yang sudah dibooking)
  async getCalendarEvents(buildingId = null) {
    try {
      const url = buildingId 
        ? `${apiConfig.baseURL}/calendar-events?building_id=${buildingId}`
        : `${apiConfig.baseURL}/calendar-events`;
        
      const response = await fetch(url, { headers: getAuthHeaders() });
      return await handleResponse(response);
    } catch (error) {
      return { success: false, message: error.message, data: [] };
    }
  },

  // CREATE Reservasi baru (oleh Customer)
  async createReservation(reservationData) {
    // Sesuai backend store() Anda, tidak perlu FormData kecuali ada upload dokumen
    const response = await fetch(`${apiConfig.baseURL}/reservations`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(reservationData)
    });
    return handleResponse(response);
  },

  // GET Riwayat Reservasi milik Customer yang sedang login
  async getMyReservations() {
    try {
      const response = await fetch(`${apiConfig.baseURL}/my-reservations`, {
        headers: getAuthHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      return { success: false, message: error.message, data: [] };
    }
  },

  // ==========================================
  // ADMIN (Kelola Reservasi)
  // ==========================================

  // GET semua reservasi (Admin)
  async getAllReservationsAdmin() {
    try {
      const response = await fetch(`${apiConfig.baseURL}/admin/reservations`, {
        headers: getAuthHeaders()
      });
      return await handleResponse(response);
    } catch (error) {
      return { success: false, message: error.message, data: [] };
    }
  },

  // GET detail reservasi (Admin)
  async getReservationById(id) {
    const response = await fetch(`${apiConfig.baseURL}/admin/reservations/${id}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // APPROVE (Setujui Reservasi & Generate VA)
  async approveReservation(id) {
    const response = await fetch(`${apiConfig.baseURL}/admin/reservations/${id}/approve`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // REJECT (Tolak Reservasi)
  async rejectReservation(id) {
    const response = await fetch(`${apiConfig.baseURL}/admin/reservations/${id}/reject`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // RESCHEDULE (Ubah Jadwal Reservasi oleh Admin)
  async rescheduleReservation(id, newDate) {
    const response = await fetch(`${apiConfig.baseURL}/admin/reservations/${id}/reschedule`, {
      method: 'PUT',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ event_date: newDate })
    });
    return handleResponse(response);
  },

  // CONFIRM PAYMENT (Konfirmasi Pembayaran Manual oleh Admin)
  async confirmPayment(paymentId) {
    const response = await fetch(`${apiConfig.baseURL}/admin/payments/${paymentId}/confirm`, {
      method: 'PUT',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};