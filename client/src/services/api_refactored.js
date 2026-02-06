/**
 * API Service Configuration
 * 
 * This module provides centralized API client configuration and reusable service endpoints.
 * All API calls go through the configured axios instance with automatic:
 * - JWT token injection
 * - Error handling
 * - Request/response interception
 * - Timeout management
 */

import axios from 'axios';

// Configuration
const isDevelopment = import.meta.env.MODE === 'development';
const API_BASE_URL = isDevelopment 
  ? '/api' 
  : (import.meta.env.VITE_API_URL || 'http://localhost:5001/api');

const DEFAULT_TIMEOUT = 10000; // 10 seconds

/**
 * Create axios instance with default config
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: DEFAULT_TIMEOUT,
});

/**
 * Request interceptor - Add auth token
 */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor - Handle auth failures
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Clear stored credentials
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Don't redirect if already on login page
      if (window.location.pathname !== '/login' && 
          window.location.pathname !== '/hospital/login') {
        // Optional: Redirect to login
        // window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Generic API request handler with error handling
 */
const handleApiResponse = (response) => {
  return response.data;
};

const handleApiError = (error) => {
  const message = error.response?.data?.message || 
                  error.message || 
                  'An error occurred';
  console.error('API Error:', message);
  throw new Error(message);
};

// ============================================================================
// AUTH SERVICE
// ============================================================================

export const authService = {
  /**
   * Initiate user signup
   * @param {Object} data - { fullName, email, phone, password, role }
   */
  signupInitiate: (data) =>
    apiClient.post('/auth/signup/initiate', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Verify OTP and complete signup
   * @param {Object} data - { email or phone, otp }
   */
  signupVerify: (data) =>
    apiClient.post('/auth/signup/verify', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * User login
   * @param {Object} data - { email or phone, password }
   */
  login: (data) =>
    apiClient.post('/auth/login', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Get current user profile
   */
  me: () =>
    apiClient.get('/auth/me')
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Logout
   */
  logout: () =>
    apiClient.post('/auth/logout')
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Initiate password reset
   * @param {Object} data - { phone }
   */
  forgotPasswordInitiate: (data) =>
    apiClient.post('/auth/forgot/initiate', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Complete password reset
   * @param {Object} data - { phone, otp, newPassword }
   */
  forgotPasswordVerify: (data) =>
    apiClient.post('/auth/forgot/verify', data)
      .then(handleApiResponse)
      .catch(handleApiError),
};

// ============================================================================
// HOSPITAL SERVICE
// ============================================================================

export const hospitalService = {
  /**
   * Get all hospitals
   * @param {Object} options - { page, limit, specialty, location }
   */
  getAll: (options = {}) =>
    apiClient.get('/hospitals', { params: options })
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Get hospital by ID
   * @param {string} id - Hospital ID
   */
  getById: (id) =>
    apiClient.get(`/hospitals/${id}`)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Create new hospital
   * @param {Object} data - Hospital data
   */
  create: (data) =>
    apiClient.post('/hospitals', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Update hospital
   * @param {string} id - Hospital ID
   * @param {Object} data - Updated data
   */
  update: (id, data) =>
    apiClient.put(`/hospitals/${id}`, data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Delete hospital
   * @param {string} id - Hospital ID
   */
  delete: (id) =>
    apiClient.delete(`/hospitals/${id}`)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Search hospitals by specialty
   * @param {string} specialty - Medical specialty
   */
  searchBySpecialty: (specialty) =>
    apiClient.get(`/hospitals/search/specialty/${specialty}`)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Get nearby hospitals
   * @param {Object} location - { lat, lng }
   * @param {number} radius - Search radius in km
   */
  getNearby: (location, radius = 10) =>
    apiClient.get('/hospitals/nearby', { params: { ...location, radius } })
      .then(handleApiResponse)
      .catch(handleApiError),
};

// ============================================================================
// SYMPTOM SEARCH SERVICE
// ============================================================================

export const symptomSearchService = {
  /**
   * Search by symptom
   * @param {string} symptomText - User description of symptoms
   */
  search: (symptomText) =>
    apiClient.post('/symptom-search', { symptoms: symptomText })
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Match specialty by symptom
   * @param {string} symptomText - Symptom description
   */
  matchSpecialty: (symptomText) =>
    apiClient.post('/symptom-search/match-specialty', { symptom: symptomText })
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Get recommendations based on symptoms
   * @param {Object} data - { symptoms, location, urgency }
   */
  getRecommendations: (data) =>
    apiClient.post('/symptom-search/recommendations', data)
      .then(handleApiResponse)
      .catch(handleApiError),
};

// ============================================================================
// AMBULANCE SERVICE
// ============================================================================

export const ambulanceService = {
  /**
   * Request ambulance
   * @param {Object} data - { location, destination, patientDetails }
   */
  request: (data) =>
    apiClient.post('/ambulance-routing/request', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Track ambulance
   * @param {string} requestId - Ambulance request ID
   */
  track: (requestId) =>
    apiClient.get(`/ambulance-routing/${requestId}/track`)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Get route optimization
   * @param {Object} data - { origin, destination }
   */
  optimizeRoute: (data) =>
    apiClient.post('/ambulance-routing/optimize', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Cancel ambulance request
   * @param {string} requestId - Request ID
   */
  cancel: (requestId) =>
    apiClient.post(`/ambulance-routing/${requestId}/cancel`)
      .then(handleApiResponse)
      .catch(handleApiError),
};

// ============================================================================
// AI/ENHANCEMENT SERVICE
// ============================================================================

export const aiService = {
  /**
   * Get AI-powered symptom analysis
   * @param {Object} data - { symptoms, medicalHistory }
   */
  analyzeSymptoms: (data) =>
    apiClient.post('/enhanced-ai/analyze-symptoms', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Get personalized recommendations
   * @param {Object} data - Analysis and user data
   */
  getPersonalizedRecommendations: (data) =>
    apiClient.post('/enhanced-ai/recommendations', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Search hospitals with semantic understanding
   * @param {Object} data - { query, location, preferences }
   */
  searchHospitals: (data) =>
    apiClient.post('/enhanced-ai/search-hospitals', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Check real-time hospital availability
   * @param {string} hospitalId - Hospital ID
   */
  checkAvailability: (hospitalId) =>
    apiClient.get(`/enhanced-ai/availability/${hospitalId}`)
      .then(handleApiResponse)
      .catch(handleApiError),
};

// ============================================================================
// PROFILE SERVICE (Extend as needed)
// ============================================================================

export const profileService = {
  /**
   * Update user profile
   * @param {Object} data - User data to update
   */
  update: (data) =>
    apiClient.put('/profile', data)
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Get user profile
   */
  get: () =>
    apiClient.get('/profile')
      .then(handleApiResponse)
      .catch(handleApiError),

  /**
   * Upload profile picture
   * @param {File} file - Image file
   */
  uploadPicture: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/profile/picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
      .then(handleApiResponse)
      .catch(handleApiError);
  },
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get the current API base URL
 */
export const getApiBaseUrl = () => API_BASE_URL;

/**
 * Set a custom API base URL (for testing)
 */
export const setApiBaseUrl = (url) => {
  apiClient.defaults.baseURL = url;
};

/**
 * Set auth token
 */
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  }
};

/**
 * Clear auth token
 */
export const clearAuthToken = () => {
  localStorage.removeItem('token');
  delete apiClient.defaults.headers.common.Authorization;
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

// ============================================================================
// EXPORT
// ============================================================================

export default apiClient;
