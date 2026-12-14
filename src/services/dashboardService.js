// src/services/dashboardService.js
import { apiConfig, getAuthHeaders } from './apiConfig';

const fetchWithTimeout = (url, options = {}, timeout = 4000) => {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Request timeout')), timeout)
    ),
  ]);
};

export const dashboardService = {
  async getBuildings() {
    const response = await fetchWithTimeout(
      `${apiConfig.baseURL}/admin/buildings`,
      { headers: getAuthHeaders() },
      4000
    );
    if (!response.ok) throw new Error('Gagal memuat data gedung');
    return response.json();
  },

  async getRecentReservations(limit = 5) {
    const response = await fetchWithTimeout(
      `${apiConfig.baseURL}/admin/reservations?per_page=${limit}`,
      { headers: getAuthHeaders() },
      4000
    );
    if (!response.ok) throw new Error('Gagal memuat data reservasi');
    return response.json();
  },

  async getCustomersCount() {
    const response = await fetchWithTimeout(
      `${apiConfig.baseURL}/admin/customers?per_page=1`,
      { headers: getAuthHeaders() },
      4000
    );
    if (!response.ok) throw new Error('Gagal memuat data customer');
    return response.json();
  },

  async approveReservation(id) {
    const response = await fetch(
      `${apiConfig.baseURL}/admin/reservations/${id}/approve`,
      {
        method: 'PUT',
        headers: getAuthHeaders(),
      }
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Gagal menyetujui reservasi');
    return data;
  },

  /**
   * Mengambil semua data dashboard secara paralel (seperti pola referensi)
   */
  async getDashboardOverview() {
    const [buildingsRes, reservationsRes, customersRes] = await Promise.allSettled([
      this.getBuildings(),
      this.getRecentReservations(5),
      this.getCustomersCount(),
    ]);

    const isBuildingsOk = buildingsRes.status === 'fulfilled' && buildingsRes.value?.success !== false;
    const isReservationsOk = reservationsRes.status === 'fulfilled' && reservationsRes.value?.success !== false;
    const isCustomersOk = customersRes.status === 'fulfilled' && customersRes.value?.success !== false;

    if (!isBuildingsOk && !isReservationsOk && !isCustomersOk) {
      throw new Error('Tidak dapat terhubung ke server API. Menampilkan data simulasi.');
    }

    // 1. Olah Gedung
    let totalBuildings = 0;
    let buildingSummary = [];
    if (isBuildingsOk) {
      const bData = buildingsRes.value.data;
      const list = Array.isArray(bData) ? bData : bData?.data || [];
      totalBuildings = list.length;
      buildingSummary = list.slice(0, 3);
    }

    // 2. Olah Reservasi & Pendapatan
    let pendingReservations = 0;
    let approvedReservations = 0;
    let rejectedReservations = 0;
    let totalRevenue = 0;
    let recentReservations = [];

    if (isReservationsOk) {
      const rData = reservationsRes.value.data;
      const list = Array.isArray(rData) ? rData : rData?.reservations || rData?.data || [];

      if (rData?.statistics) {
        pendingReservations = rData.statistics.pending || 0;
        approvedReservations = rData.statistics.approved || 0;
        rejectedReservations = rData.statistics.rejected || 0;
        totalRevenue = rData.statistics.revenue || 0;
      } else {
        pendingReservations = list.filter((r) => r.status === 'pending').length;
        approvedReservations = list.filter((r) => r.status === 'approved').length;
        rejectedReservations = list.filter((r) => r.status === 'rejected').length;
        totalRevenue = list
          .filter((r) => r.status === 'approved')
          .reduce((sum, r) => sum + (parseFloat(r.total_price) || 0), 0);
      }

      recentReservations = list.slice(0, 5).map((item) => ({
        id: item.id,
        name: item.user?.name || item.renter_name || 'Penyewa',
        event_name: item.event_name || 'Acara Umum',
        building: item.building?.name || 'Gedung',
        date: item.event_date,
        time: `${item.start_time?.slice(0, 5) || '08:00'} - ${item.end_time?.slice(0, 5) || '17:00'}`,
        total_price: item.total_price || 0,
        status: item.status || 'pending',
      }));
    }

    // 3. Olah Customer
    let totalCustomers = 0;
    if (isCustomersOk) {
      const cData = customersRes.value.data;
      totalCustomers = cData?.total ?? (Array.isArray(cData) ? cData.length : 0);
    }

    return {
      stats: {
        totalBuildings,
        pendingReservations,
        approvedReservations,
        rejectedReservations,
        totalRevenue,
        totalCustomers,
      },
      recentReservations,
      buildingSummary,
      apiStatus: {
        buildings: isBuildingsOk ? 'success' : 'error',
        reservations: isReservationsOk ? 'success' : 'error',
        customers: isCustomersOk ? 'success' : 'error',
      },
    };
  },
};