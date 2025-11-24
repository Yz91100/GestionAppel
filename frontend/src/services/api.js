import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

if (!rawApiUrl) {
  throw new Error('La variable VITE_API_URL doit être définie dans le fichier .env');
}

export const API_URL = rawApiUrl;
export const API_BASE_URL = API_URL.endsWith('/api') ? API_URL.slice(0, -4) : API_URL;

export const buildAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (!config.headers.Authorization) {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default api;