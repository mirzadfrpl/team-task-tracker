import axios from 'axios';

// Ganti dengan alamat backend PHP Anda
const BASE_URL = 'http://localhost:8000/api'; 

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: Menambahkan token ke Header Authorization
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor: Menangani error 401 (Unauthenticated)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Jika token expired/invalid, hapus token dan redirect ke login
      localStorage.removeItem('token');
      // Menggunakan window.location untuk force reload dan redirect
      window.location = '/login'; 
    }
    return Promise.reject(error);
  }
);

export default api;