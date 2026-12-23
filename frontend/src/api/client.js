import axios from 'axios';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('veersetu_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('veersetu_token')) {
      localStorage.removeItem('veersetu_token');
      localStorage.removeItem('veersetu_user');
    }
    return Promise.reject(err);
  }
);

export default client;
