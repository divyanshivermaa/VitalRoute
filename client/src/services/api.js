import axios from 'axios';

// Use relative URL when in development to leverage Vite proxy
const isDevelopment = import.meta.env.MODE === 'development';
const API_BASE_URL = isDevelopment ? '/api' : (import.meta.env.VITE_API_URL || 'http://localhost:5001/api');

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Required for cookies
  timeout: 10000, // 10 second timeout
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add any request headers here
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

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized responses
    if (error.response?.status === 401 && !originalRequest._retry) {
      // For now, just redirect to login if we get a 401
      // We can implement refresh token logic later when the backend supports it
      if (window.location.pathname !== '/login') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Optional: Redirect to login
        // window.location.href = '/login';
      }
    }

    // Handle other errors
    if (error.response?.status >= 500) {
      console.error('Server Error:', error.response.data);
    }

    return Promise.reject(error);
  }
);

// Symptom Search Service
export const symptomSearchService = {
  searchSymptoms: (query) => apiClient.post('/symptom-search', { query }),
};

// Auth Service
export const authService = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  me: () => apiClient.get('/auth/me'),
  logout: () => apiClient.post('/auth/logout'),
  signupInitiate: (payload) => apiClient.post('/auth/signup/initiate', payload),
  signupVerify: (payload) => apiClient.post('/auth/signup/verify', payload),
  forgotInitiate: (payload) => apiClient.post('/auth/forgot/initiate', payload),
  forgotVerify: (payload) => apiClient.post('/auth/forgot/verify', payload),
}

// Hospital Service
export const hospitalService = {
  getProfile: () => apiClient.get('/hospitals/profile'),
  updateProfile: (data) => apiClient.put('/hospitals/profile', data),
  getStats: () => apiClient.get('/hospitals/stats'),
  getDoctors: () => apiClient.get('/hospitals/doctors'),
  updateBedCount: (data) => apiClient.put('/hospitals/beds', data),
  addDoctor: (data) => apiClient.post('/hospitals/doctors', data),
  deleteDoctor: (id) => apiClient.delete(`/hospitals/doctors/${id}`),
  getRecommendations: (params) => apiClient.get('/hospitals/recommendations', { params }),
}

export default apiClient

