import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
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

export default apiClient

