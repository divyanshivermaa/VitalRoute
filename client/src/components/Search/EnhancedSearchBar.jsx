import { useState, useEffect } from 'react'
import { Search, Filter, MapPin, Clock, Star, Activity } from 'lucide-react'

const EnhancedSearchBar = ({ onSearch, onResults }) => {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({
    specialties: [],
    services: [],
    rating: 0,
    distance: 50,
    availability: {
      emergency: null,
      icuBeds: null,
      generalBeds: null,
      maxWaitTime: null
    }
  })
  const [showFilters, setShowFilters] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [searchMode, setSearchMode] = useState('semantic') // 'semantic' | 'keyword' | 'hybrid'

  const specialties = [
    'Cardiology', 'Neurology', 'Emergency Medicine', 'Trauma Surgery',
    'Orthopedics', 'General Surgery', 'Pediatrics', 'Oncology',
    'Psychiatry', 'Dermatology', 'Gynecology', 'Urology'
  ]

  const services = [
    'Emergency Care', 'ICU', 'Cardiac Care', 'Neurosurgery',
    'Orthopedic Surgery', 'Diagnostic Services', 'Maternity Care',
    'Pediatric Care', 'Cancer Treatment', 'Mental Health Services'
  ]

  const handleSearch = async (searchType = 'enhanced') => {
    if (!query.trim()) return

    setLoading(true)
    try {
      let endpoint = '/api/enhanced-ai/'
      
      if (searchType === 'symptoms') {
        endpoint += 'analyze-symptoms'
      } else if (searchType === 'hospitals') {
        endpoint += 'search-hospitals'
      } else {
        endpoint += 'advanced-search'
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          filters: searchType === 'advanced' ? filters : {},
          sortBy: 'relevance',
          page: 1,
          limit: 10
        })
      })

      const data = await response.json()
      
      if (data.success) {
        setSearchResults(data.results || data.recommendedFacilities || [])
        if (onResults) {
          onResults(data)
        }
      }
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }))
  }

  const handleAvailabilityFilter = (availabilityType, value) => {
    setFilters(prev => ({
      ...prev,
      availability: {
        ...prev.availability,
        [availabilityType]: value
      }
    }))
  }

  const clearFilters = () => {
    setFilters({
      specialties: [],
      services: [],
      rating: 0,
      distance: 50,
      availability: {
        emergency: null,
        icuBeds: null,
        generalBeds: null,
        maxWaitTime: null
      }
    })
  }

  const getAvailabilityStatus = (availability) => {
    if (availability.emergency) {
      return { color: 'text-green-600', bg: 'bg-green-100', text: 'Emergency Available' }
    }
    return { color: 'text-red-600', bg: 'bg-red-100', text: 'Emergency Unavailable' }
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      {/* Search Input Section */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center space-x-4 mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Enhanced Hospital Search</h2>
          <div className="flex space-x-2">
            <button
              onClick={() => setSearchMode('semantic')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                searchMode === 'semantic' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Semantic
            </button>
            <button
              onClick={() => setSearchMode('hybrid')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                searchMode === 'hybrid' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Hybrid
            </button>
            <button
              onClick={() => setSearchMode('keyword')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                searchMode === 'keyword' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Keyword
            </button>
          </div>
        </div>

        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe symptoms, hospital name, or medical needs..."
            className="w-full px-6 py-4 pr-14 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-gray-900 placeholder-gray-500"
            onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchMode === 'semantic' ? 'symptoms' : 'hospitals')}
          />
          <button
            onClick={() => handleSearch(searchMode === 'semantic' ? 'symptoms' : 'hospitals')}
            disabled={loading || !query.trim()}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
            ) : (
              <Search className="w-5 h-5" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="text-gray-500">Examples:</span>
            <button
              onClick={() => setQuery('chest pain and difficulty breathing')}
              className="text-blue-600 hover:text-blue-800 underline"
            >
              chest pain & breathing
            </button>
            <span className="text-gray-400">•</span>
            <button
              onClick={() => setQuery('best cardiology hospital near me')}
              className="text-blue-600 hover:text-blue-800 underline"
            >
              cardiology hospital
            </button>
            <span className="text-gray-400">•</span>
            <button
              onClick={() => setQuery('emergency trauma center')}
              className="text-blue-600 hover:text-blue-800 underline"
            >
              emergency trauma
            </button>
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
            {Object.values(filters.specialties).length > 0 && (
              <span className="bg-blue-500 text-white px-2 py-1 rounded-full text-xs">
                {Object.values(filters.specialties).length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Advanced Filters</h3>
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear All
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Specialties Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Specialties</label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {specialties.map(specialty => (
                  <label key={specialty} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.specialties.includes(specialty)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          handleFilterChange('specialties', [...filters.specialties, specialty])
                        } else {
                          handleFilterChange('specialties', filters.specialties.filter(s => s !== specialty))
                        }
                      }}
                      className="mr-2"
                    />
                    <span className="text-sm">{specialty}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Services Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Services</label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {services.map(service => (
                  <label key={service} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.services.includes(service)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          handleFilterChange('services', [...filters.services, service])
                        } else {
                          handleFilterChange('services', filters.services.filter(s => s !== service))
                        }
                      }}
                      className="mr-2"
                    />
                    <span className="text-sm">{service}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Rating & Distance */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Rating: {filters.rating}+
                </label>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="0.5"
                  value={filters.rating}
                  onChange={(e) => handleFilterChange('rating', parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Distance: {filters.distance}km
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={filters.distance}
                  onChange={(e) => handleFilterChange('distance', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Availability Filters */}
          <div className="mt-6 pt-6 border-t">
            <h4 className="text-sm font-medium text-gray-700 mb-4">Availability Requirements</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.availability.emergency === true}
                    onChange={(e) => handleAvailabilityFilter('emergency', e.target.checked ? true : null)}
                    className="mr-2"
                  />
                  <span className="text-sm">Emergency Available</span>
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min ICU Beds</label>
                <input
                  type="number"
                  min="0"
                  value={filters.availability.icuBeds || ''}
                  onChange={(e) => handleAvailabilityFilter('icuBeds', e.target.value ? parseInt(e.target.value) : null)}
                  className="w-full px-2 py-1 border rounded"
                  placeholder="Any"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min General Beds</label>
                <input
                  type="number"
                  min="0"
                  value={filters.availability.generalBeds || ''}
                  onChange={(e) => handleAvailabilityFilter('generalBeds', e.target.value ? parseInt(e.target.value) : null)}
                  className="w-full px-2 py-1 border rounded"
                  placeholder="Any"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Wait Time (min)</label>
                <input
                  type="number"
                  min="0"
                  value={filters.availability.maxWaitTime || ''}
                  onChange={(e) => handleAvailabilityFilter('maxWaitTime', e.target.value ? parseInt(e.target.value) : null)}
                  className="w-full px-2 py-1 border rounded"
                  placeholder="Any"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Search Results ({searchResults.length})
          </h3>
          
          <div className="space-y-4">
            {searchResults.map((result, index) => {
              const availabilityStatus = result.availability ? getAvailabilityStatus(result.availability) : null
              
              return (
                <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-gray-900">{result.name}</h4>
                      <p className="text-gray-600 text-sm mb-2">{result.location}</p>
                      
                      <div className="flex flex-wrap gap-2 mb-3">
                        {result.specialties?.map((specialty, idx) => (
                          <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                            {specialty}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span className="font-medium">{result.rating || 'N/A'}</span>
                        </div>
                        
                        {result.distance && (
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4 text-gray-500" />
                            <span>{result.distance}km</span>
                          </div>
                        )}
                        
                        {result.availability && (
                          <>
                            <div className="flex items-center space-x-1">
                              <Activity className="w-4 h-4 text-gray-500" />
                              <span>{result.availability.icuBeds} ICU beds</span>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span>{result.availability.waitTime}min wait</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {availabilityStatus && (
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${availabilityStatus.bg} ${availabilityStatus.color}`}>
                        {availabilityStatus.text}
                      </div>
                    )}
                  </div>

                  {result.semanticScore && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Match Type: {result.matchType || 'keyword'}</span>
                        <span>Relevance: {Math.round(result.semanticScore * 100)}%</span>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default EnhancedSearchBar
