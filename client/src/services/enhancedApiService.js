import axios from 'axios'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000'

// Enhanced AI Service API
export const enhancedAIApi = {
  // Enhanced symptom analysis with semantic search
  analyzeSymptoms: async (query, userLocation) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/enhanced-ai/analyze-symptoms`, {
        query,
        userLocation
      })
      return response.data
    } catch (error) {
      console.error('Enhanced symptom analysis error:', error)
      throw error
    }
  },

  // Semantic hospital search
  searchHospitals: async (query, filters = {}) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/enhanced-ai/search-hospitals`, {
        query,
        filters
      })
      return response.data
    } catch (error) {
      console.error('Hospital search error:', error)
      throw error
    }
  },

  // Personalized recommendations
  getRecommendations: async (symptoms, userLocation, preferences = {}, medicalHistory = []) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/enhanced-ai/recommendations`, {
        symptoms,
        userLocation,
        preferences,
        medicalHistory
      })
      return response.data
    } catch (error) {
      console.error('Recommendations error:', error)
      throw error
    }
  },

  // Advanced search with filtering
  advancedSearch: async (query, filters = {}, sortBy = 'relevance', page = 1, limit = 10) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/enhanced-ai/advanced-search`, {
        query,
        filters,
        sortBy,
        page,
        limit
      })
      return response.data
    } catch (error) {
      console.error('Advanced search error:', error)
      throw error
    }
  },

  // Real-time availability check
  checkAvailability: async (hospitalIds) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/enhanced-ai/check-availability`, {
        hospitalIds
      })
      return response.data
    } catch (error) {
      console.error('Availability check error:', error)
      throw error
    }
  }
}

// Analytics API
export const analyticsApi = {
  // Get dashboard metrics
  getDashboardMetrics: async (timeRange = '7d') => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/analytics/dashboard?timeRange=${timeRange}`)
      return response.data
    } catch (error) {
      console.error('Dashboard metrics error:', error)
      throw error
    }
  },

  // Get search trends
  getSearchTrends: async (timeRange = '7d') => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/analytics/search-trends?timeRange=${timeRange}`)
      return response.data
    } catch (error) {
      console.error('Search trends error:', error)
      throw error
    }
  },

  // Get hospital performance metrics
  getHospitalMetrics: async (timeRange = '7d') => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/analytics/hospital-metrics?timeRange=${timeRange}`)
      return response.data
    } catch (error) {
      console.error('Hospital metrics error:', error)
      throw error
    }
  },

  // Get user activity data
  getUserActivity: async (timeRange = '24h') => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/analytics/user-activity?timeRange=${timeRange}`)
      return response.data
    } catch (error) {
      console.error('User activity error:', error)
      throw error
    }
  },

  // Export analytics data
  exportData: async (format = 'csv', dataType = 'all') => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/analytics/export?format=${format}&type=${dataType}`, {
        responseType: 'blob'
      })
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `analytics-${dataType}.${format}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      return response.data
    } catch (error) {
      console.error('Export data error:', error)
      throw error
    }
  }
}

// Hospital Management API
export const hospitalApi = {
  // Get hospital details
  getHospitalDetails: async (hospitalId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/hospitals/${hospitalId}`)
      return response.data
    } catch (error) {
      console.error('Get hospital details error:', error)
      throw error
    }
  },

  // Update hospital information
  updateHospital: async (hospitalId, updates) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/hospitals/${hospitalId}`, updates)
      return response.data
    } catch (error) {
      console.error('Update hospital error:', error)
      throw error
    }
  },

  // Add new hospital
  addHospital: async (hospitalData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/hospitals`, hospitalData)
      return response.data
    } catch (error) {
      console.error('Add hospital error:', error)
      throw error
    }
  },

  // Get nearby hospitals
  getNearbyHospitals: async (latitude, longitude, radius = 10) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/hospitals/nearby`, {
        params: { latitude, longitude, radius }
      })
      return response.data
    } catch (error) {
      console.error('Get nearby hospitals error:', error)
      throw error
    }
  },

  // Get hospital reviews
  getHospitalReviews: async (hospitalId, page = 1, limit = 10) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/hospitals/${hospitalId}/reviews`, {
        params: { page, limit }
      })
      return response.data
    } catch (error) {
      console.error('Get hospital reviews error:', error)
      throw error
    }
  },

  // Submit hospital review
  submitReview: async (hospitalId, reviewData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/hospitals/${hospitalId}/reviews`, reviewData)
      return response.data
    } catch (error) {
      console.error('Submit review error:', error)
      throw error
    }
  }
}

// User Profile API
export const userApi = {
  // Get user profile
  getProfile: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/user/profile`)
      return response.data
    } catch (error) {
      console.error('Get profile error:', error)
      throw error
    }
  },

  // Update user profile
  updateProfile: async (profileData) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/user/profile`, profileData)
      return response.data
    } catch (error) {
      console.error('Update profile error:', error)
      throw error
    }
  },

  // Get user search history
  getSearchHistory: async (page = 1, limit = 20) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/user/search-history`, {
        params: { page, limit }
      })
      return response.data
    } catch (error) {
      console.error('Get search history error:', error)
      throw error
    }
  },

  // Save search to history
  saveSearch: async (searchData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/user/search-history`, searchData)
      return response.data
    } catch (error) {
      console.error('Save search error:', error)
      throw error
    }
  },

  // Get user preferences
  getPreferences: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/user/preferences`)
      return response.data
    } catch (error) {
      console.error('Get preferences error:', error)
      throw error
    }
  },

  // Update user preferences
  updatePreferences: async (preferences) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/user/preferences`, preferences)
      return response.data
    } catch (error) {
      console.error('Update preferences error:', error)
      throw error
    }
  }
}

// Emergency Services API
export const emergencyApi = {
  // Request emergency ambulance
  requestAmbulance: async (requestData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/emergency/ambulance-request`, requestData)
      return response.data
    } catch (error) {
      console.error('Ambulance request error:', error)
      throw error
    }
  },

  // Get ambulance status
  getAmbulanceStatus: async (requestId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/emergency/ambulance-status/${requestId}`)
      return response.data
    } catch (error) {
      console.error('Get ambulance status error:', error)
      throw error
    }
  },

  // Get emergency contacts
  getEmergencyContacts: async (location) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/emergency/contacts`, {
        params: { location }
      })
      return response.data
    } catch (error) {
      console.error('Get emergency contacts error:', error)
      throw error
    }
  },

  // Report emergency
  reportEmergency: async (emergencyData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/emergency/report`, emergencyData)
      return response.data
    } catch (error) {
      console.error('Report emergency error:', error)
      throw error
    }
  }
}

// Utility functions
export const utils = {
  // Get user's current location
  getCurrentLocation: () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          })
        },
        (error) => {
          reject(error)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      )
    })
  },

  // Calculate distance between two points
  calculateDistance: (lat1, lon1, lat2, lon2) => {
    const R = 6371 // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c
  },

  // Format time ago
  formatTimeAgo: (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000)
    
    let interval = Math.floor(seconds / 31536000)
    if (interval > 1) return interval + ' years ago'
    if (interval === 1) return '1 year ago'
    
    interval = Math.floor(seconds / 2592000)
    if (interval > 1) return interval + ' months ago'
    if (interval === 1) return '1 month ago'
    
    interval = Math.floor(seconds / 86400)
    if (interval > 1) return interval + ' days ago'
    if (interval === 1) return '1 day ago'
    
    interval = Math.floor(seconds / 3600)
    if (interval > 1) return interval + ' hours ago'
    if (interval === 1) return '1 hour ago'
    
    interval = Math.floor(seconds / 60)
    if (interval > 1) return interval + ' minutes ago'
    if (interval === 1) return '1 minute ago'
    
    return 'Just now'
  },

  // Format rating
  formatRating: (rating) => {
    if (typeof rating !== 'number') return 'N/A'
    return rating.toFixed(1)
  },

  // Debounce function
  debounce: (func, wait) => {
    let timeout
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  }
}

export default {
  enhancedAIApi,
  analyticsApi,
  hospitalApi,
  userApi,
  emergencyApi,
  utils
}
