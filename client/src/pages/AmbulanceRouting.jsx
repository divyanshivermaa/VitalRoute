import { useState } from 'react'
import { ambulanceRoutingService } from '../services/api'

const AmbulanceRouting = () => {
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    priority: 'medium',
    patientCondition: ''
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await ambulanceRoutingService.optimizeRoute(formData)
      setResult(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to optimize route. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-primary mb-2">AI-Optimized Ambulance Routing</h1>
        <p className="text-gray-600 text-lg">Get the fastest route based on real-time conditions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary mb-6">Route Request</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Origin Location
              </label>
              <input
                type="text"
                name="origin"
                value={formData.origin}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 123 Main St, City"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Destination (Hospital/Facility)
              </label>
              <input
                type="text"
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., General Hospital, City"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Priority Level
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="input-field"
              >
                <option value="low">Low - Non-Emergency</option>
                <option value="medium">Medium - Urgent</option>
                <option value="high">High - Critical</option>
                <option value="critical">Critical - Life-Threatening</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Patient Condition (Optional)
              </label>
              <textarea
                name="patientCondition"
                value={formData.patientCondition}
                onChange={handleChange}
                className="input-field"
                rows="3"
                placeholder="Brief description of patient condition..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-emergency w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Optimizing Route...' : 'Get Optimized Route'}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary mb-6">Route Results</h2>
          {!result && !loading && (
            <div className="text-center text-gray-500 py-12">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              <p>Submit a route request to see optimized results</p>
            </div>
          )}

          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
              <p className="mt-4 text-gray-600">Analyzing route and traffic conditions...</p>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="bg-accent/10 border border-accent rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-gray-700">Estimated Time</span>
                  <span className="text-2xl font-bold text-accent">{result.estimatedTime} min</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-gray-700">Distance</span>
                  <span className="text-lg font-bold text-primary">{result.distance} km</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Traffic Status</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    result.trafficStatus === 'Clear' ? 'bg-green-100 text-green-800' :
                    result.trafficStatus === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {result.trafficStatus}
                  </span>
                </div>
              </div>

              {result.routeSteps && result.routeSteps.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-3">Route Directions</h3>
                  <ol className="space-y-2">
                    {result.routeSteps.map((step, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <span className="flex-shrink-0 w-6 h-6 bg-accent text-white rounded-full flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </span>
                        <span className="text-gray-700">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {result.alternativeRoutes && result.alternativeRoutes.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="font-semibold text-gray-700 mb-3">Alternative Routes</h3>
                  <div className="space-y-2">
                    {result.alternativeRoutes.map((route, index) => (
                      <div key={index} className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700">{route.description}</span>
                          <span className="font-semibold text-accent">{route.time} min</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold text-gray-700 mb-2">AI Recommendations</h3>
                <p className="text-gray-600 text-sm">{result.recommendations || 'No additional recommendations at this time.'}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AmbulanceRouting

