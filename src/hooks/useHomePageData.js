// src/hooks/useHomePageData.js
import { useEffect, useState, useCallback } from 'react';
import { apiConfig, getAuthHeaders, handleResponse } from '../services/apiConfig';

const CACHE_KEY = 'siren_homepage_data';
const CACHE_TIME_KEY = 'siren_homepage_data_time';
const CACHE_DURATION = 5 * 60 * 1000; // 5 menit

export function useHomePageData() {
  const [data, setData] = useState({
    buildings: [],
    events: [],
    loading: true,
    error: null,
  });

  const fetchData = useCallback(async (forceRefresh = false) => {
    const now = Date.now();

    // 1. Cek cache terlebih dahulu jika tidak dipaksa refresh
    if (!forceRefresh) {
      const cachedData = localStorage.getItem(CACHE_KEY);
      const cacheTime = localStorage.getItem(CACHE_TIME_KEY);

      if (cachedData && cacheTime && now - parseInt(cacheTime, 10) < CACHE_DURATION) {
        setData({
          ...JSON.parse(cachedData),
          loading: false,
          error: null,
        });
        return;
      }
    }

    setData((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const headers = getAuthHeaders();

      // 2. Fetch data Gedung (dan jadwal kalender secara paralel jika endpoint sudah tersedia)
      const [buildingsRes, calendarRes] = await Promise.all([
        fetch(`${apiConfig.baseURL}/buildings`, { headers }).then(handleResponse),
        // Opsional: jika endpoint /reservations/public atau /calendar belum dibuat, fallback ke array kosong
        fetch(`${apiConfig.baseURL}/reservations/calendar`, { headers })
          .then((res) => (res.ok ? res.json() : { data: [] }))
          .catch(() => ({ data: [] })),
      ]);

      const buildingsList = Array.isArray(buildingsRes.data)
        ? buildingsRes.data
        : buildingsRes.data?.data || [];

      // Format data jadwal untuk FullCalendar (warna merah #BF0603 sesuai tema SIREN)
      const rawEvents = Array.isArray(calendarRes.data) ? calendarRes.data : [];
      const formattedEvents = rawEvents.map((item) => ({
        id: item.id,
        title: `${item.building?.name || 'Gedung'} - Dibooking`,
        start: item.event_date,
        end: item.event_date,
        backgroundColor: '#BF0603',
        borderColor: '#8D0801',
      }));

      const newData = {
        buildings: buildingsList,
        events: formattedEvents,
      };

      setData({
        ...newData,
        loading: false,
        error: null,
      });

      // 3. Simpan ke localStorage cache
      localStorage.setItem(CACHE_KEY, JSON.stringify(newData));
      localStorage.setItem(CACHE_TIME_KEY, now.toString());
    } catch (err) {
      console.error('Gagal memuat data HomePage:', err);
      setData((prev) => ({
        ...prev,
        loading: false,
        error: err.message || 'Gagal memuat data gedung dari server.',
      }));
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    ...data,
    refetch: () => fetchData(true),
  };
}