// src/services/apiConfig.js
export const apiConfig = {
  baseURL: 'http://localhost:8000/api', // Sesuaikan dengan URL backend
};

export const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  return {
    'Accept': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    // Handle error validasi Laravel (422)
    if (response.status === 422 && data.data) {
      const errorMessages = Object.values(data.data).flat().join(', ');
      throw new Error(errorMessages);
    }
    throw new Error(data.message || 'Terjadi kesalahan pada server');
  }
  
  return data;
};