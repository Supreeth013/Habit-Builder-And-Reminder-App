import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Auth API calls
export const authAPI = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  signup: (userData) => api.post('/api/auth/signup', userData),
};

// Habits API calls
export const habitsAPI = {
  getHabits: () => api.get('/api/habits'),
  getStats: () => api.get('/api/habits/stats'),
  createHabit: (habitData) => api.post('/api/habits/create', habitData),
  deleteHabit: (habitId) => api.delete(`/api/habits/delete/${habitId}`),
  completeHabit: (habitId, completedAt) => 
    api.post(`/api/habits/complete/${habitId}`, { completedAt }),
};

export default api;
