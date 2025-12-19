import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000', // Sesuai port backend Python
});

// --- INTERCEPTOR ---
// Otomatis menyisipkan Token JWT ke setiap request jika user sudah login
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;