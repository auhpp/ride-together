import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080',
  withCredentials: true, //để gửi cookie kèm request
  headers: {
    'Content-Type': 'application/json',
  },
});

// ====== REQUEST INTERCEPTOR ======
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token && config.requiresAuth !== false) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);


export default API;
