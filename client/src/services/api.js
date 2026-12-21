import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem('gb_store_token') || sessionStorage.getItem('gb_store_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('gb_store_token');
      localStorage.removeItem('gb_store_user');
      sessionStorage.removeItem('gb_store_token');
      sessionStorage.removeItem('gb_store_user');
    }
    if (error.code === 'ECONNABORTED' || (!error.response && error.message === 'Network Error')) {
      return Promise.reject(
        new Error('Server is waking up or network is slow. Please retry in a few seconds.')
      );
    }
    const msg = error.response?.data?.message || error.message || 'Network request failed.';
    return Promise.reject(new Error(msg));
  }
);

export default api;
