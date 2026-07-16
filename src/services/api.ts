import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta as any).env?.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('academy_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('academy_token');
      localStorage.removeItem('academy_user');
      // Trigger a reload or custom event to force UI update
      window.dispatchEvent(new Event('academy_unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
