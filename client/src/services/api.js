import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// Ambulance Routing Service
export const ambulanceRoutingService = {
  optimizeRoute: async (routeData) => {
    const response = await apiClient.post('/ambulance-routing/optimize', routeData)
    return response
  },
}

// Symptom Search Service
export const symptomSearchService = {
  searchSymptoms: async (query) => {
    const response = await apiClient.post('/symptom-search', { query })
    return response
  },
}

// Auth Service
export const authService = {
  signupInitiate: (payload) => apiClient.post('/auth/signup/initiate', payload),
  signupVerify: (payload) => apiClient.post('/auth/signup/verify', payload),
  login: (payload) => apiClient.post('/auth/login', payload),
  me: () => apiClient.get('/auth/me'),
  logout: () => apiClient.post('/auth/logout'),
  forgotInitiate: (payload) => apiClient.post('/auth/forgot/initiate', payload),
  forgotVerify: (payload) => apiClient.post('/auth/forgot/verify', payload),
}

export default apiClient

