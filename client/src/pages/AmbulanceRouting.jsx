import { useEffect, useState } from 'react'
import RecommendationCard from '../components/RecommendationCard'

const AmbulanceRouting = () => {
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [priorityLevel, setPriorityLevel] = useState('Medium - Urgent')
  const [patientCondition, setPatientCondition] = useState('')
  const [loading, setLoading] = useState(false)
  const [routeResult, setRouteResult] = useState(null)
  const [recommendations, setRecommendations] = useState(null)
  const [selectedHospital, setSelectedHospital] = useState(null)
  const [error, setError] = useState(null)
  const [geoDenied, setGeoDenied] = useState(false)
  const [manualOriginMode, setManualOriginMode] = useState(false)

  // Booking/Tracking state
  const [bookingStep, setBookingStep] = useState('idle') // idle | confirm | tracking
  const [ambulanceType, setAmbulanceType] = useState('BLS') // BLS, ALS
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [calculatedFare, setCalculatedFare] = useState(null)
  const [vehiclePos, setVehiclePos] = useState(null)
  const [vehicleETA, setVehicleETA] = useState(null)
  const [driverInfo, setDriverInfo] = useState(null)

  const handleOriginChange = (e) => setOrigin(e.target.value)
  const handlePriorityChange = (e) => setPriorityLevel(e.target.value)
  const handleConditionChange = (e) => setPatientCondition(e.target.value)

  // Attempt to auto-detect origin using HTML5 Geolocation
  useEffect(() => {
    let cancelled = false
    const geolocate = async () => {
      if (!('geolocation' in navigator)) {
        setGeoDenied(true)
        return
      }
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          if (cancelled) return
          const { latitude, longitude } = pos.coords
          setOrigin(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`)
          setGeoDenied(false)
        },
        (err) => {
          setGeoDenied(true)
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
      )
    }
    geolocate()
    return () => { cancelled = true }
  }, [])

  const handleRouteOptimization = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setRouteResult(null)
    setBookingStep('idle')

    try {
      const res = await fetch('/api/route/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin, destination, priorityLevel, patientCondition })
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || 'Request failed')
      }
      const data = await res.json()
      setRouteResult(data)
    } catch (err) {
      setError(err.message || 'Failed to optimize route. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Debounced recommendation fetching when patientCondition changes
  useEffect(() => {
    if (!origin || (geoDenied && manualOriginMode && origin.trim().length < 2)) {
      setRecommendations(null)
      return
    }
    const controller = new AbortController()
    const t = setTimeout(async () => {
      try {
        const res = await fetch('/api/get_recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ origin, patientCondition }),
          signal: controller.signal
        })
        if (!res.ok) throw new Error('Failed to fetch recommendations')
        const data = await res.json()
        setRecommendations(data.recommendations || [])
      } catch (e) {
        if (e.name !== 'AbortError') {
          // Silently ignore in UI, optional: setError
        }
      }
    }, 500)
    return () => { clearTimeout(t); controller.abort() }
  }, [patientCondition, origin, geoDenied, manualOriginMode])

  // When a recommendation card is selected, set destination and trigger booking
  const handleSelectRecommendation = async (hospital) => {
    setSelectedHospital(hospital)
    setDestination(hospital.name)
    await handleRouteOptimization({ preventDefault: () => {} })
  }

  // Fare calculation helper
  useEffect(() => {
    if (!routeResult) return
    const baseFare = 200 // INR
    const perKm = ambulanceType === 'ALS' ? 40 : 25
    const perMin = ambulanceType === 'ALS' ? 6 : 4
    const distanceCost = (Number(routeResult.distanceKm || 0) * perKm)
    const timeCost = (Number(routeResult.estimatedTimeMin || 0) * perMin)
    const prioritySurcharge = /Critical|High/i.test(priorityLevel) ? 150 : 0
    const total = Math.max(250, Math.round(baseFare + distanceCost + timeCost + prioritySurcharge))
    setCalculatedFare(total)
  }, [routeResult, ambulanceType, priorityLevel])

  // Simulated tracking updates
  useEffect(() => {
    if (bookingStep !== 'tracking') return
    let t
    // Seed starting point near origin if available
    let lat = 0, lon = 0
    const m = (origin || '').match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/)
    if (m) { lat = parseFloat(m[1]); lon = parseFloat(m[2]) }
    setVehiclePos({ lat, lon })
    setDriverInfo({ name: 'Rajesh Kumar', phone: '+91-98XXXXXX21' })
    let eta = 8
    setVehicleETA(eta)
    t = setInterval(() => {
      lat += (Math.random() - 0.5) * 0.001
      lon += (Math.random() - 0.5) * 0.001
      eta = Math.max(1, eta - 1)
      setVehiclePos({ lat, lon })
      setVehicleETA(eta)
    }, 4000)
    return () => clearInterval(t)
  }, [bookingStep, origin])

  const startBooking = () => {
    if (!routeResult) return
    setBookingStep('confirm')
  }

  const confirmBooking = () => {
    // In a real app, call proprietary fleet API to assign ambulance
    setBookingStep('tracking')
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
          <form onSubmit={handleRouteOptimization} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Origin Location
              </label>
              {(!geoDenied && !manualOriginMode) ? (
                <input
                  type="text"
                  name="origin"
                  value={origin}
                  onChange={handleOriginChange}
                  className="input-field"
                  placeholder="Detecting current location..."
                  readOnly
                  required
                />
              ) : (
                <input
                  type="text"
                  name="origin"
                  value={origin}
                  onChange={handleOriginChange}
                  className="input-field"
                  placeholder="Enter your current location"
                  required
                />
              )}
              <div className="mt-2 text-sm text-gray-600 flex items-center justify-between">
                {geoDenied ? (
                  <span>Location access denied. Enter origin manually.</span>
                ) : (
                  <span>{origin ? 'Using your current location' : 'Attempting to detect your location...'}</span>
                )}
                <button
                  type="button"
                  className="text-accent hover:underline"
                  onClick={() => setManualOriginMode((v) => !v)}
                >
                  {manualOriginMode ? 'Use detected location' : 'Enter manually'}
                </button>
              </div>
            </div>

            {/* Destination input removed: destination will be selected from results */}

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Priority Level
              </label>
              <select
                name="priorityLevel"
                value={priorityLevel}
                onChange={handlePriorityChange}
                className="input-field"
              >
                <option value="Low - Non-Emergency">Low - Non-Emergency</option>
                <option value="Medium - Urgent">Medium - Urgent</option>
                <option value="High - Critical">High - Critical</option>
                <option value="Critical - Life-Threatening">Critical - Life-Threatening</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Patient Condition (Optional)
              </label>
              <textarea
                name="patientCondition"
                value={patientCondition}
                onChange={handleConditionChange}
                className="input-field"
                rows="3"
                placeholder="Brief description of patient condition..."
              />
            </div>

            <button
              type="submit"
              disabled={loading || !origin}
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
          {recommendations && recommendations.length > 0 && bookingStep === 'idle' && (
            <div className="mb-6 space-y-3">
              <h3 className="font-semibold text-gray-700">Recommended Hospitals</h3>
              {recommendations.map((h, idx) => (
                <RecommendationCard key={idx} hospital={h} onSelect={handleSelectRecommendation} />
              ))}
            </div>
          )}
          {!routeResult && !loading && bookingStep === 'idle' && (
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

          {routeResult && bookingStep === 'idle' && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-300 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-gray-700">Estimated Time</span>
                  <span className="text-2xl font-bold text-green-700">{routeResult.estimatedTimeMin} min</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-gray-700">Distance</span>
                  <span className="text-lg font-bold text-primary">{routeResult.distanceKm} km</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Traffic Status</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    routeResult.trafficStatus === 'Clear' ? 'bg-green-100 text-green-800' :
                    routeResult.trafficStatus === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {routeResult.trafficStatus}
                  </span>
                </div>
              </div>

              {routeResult.directions && routeResult.directions.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-3">Route Directions</h3>
                  <ol className="space-y-2">
                    {routeResult.directions.map((step, index) => (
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

              {routeResult.hospitalName && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="font-semibold text-gray-700 mb-2">Selected Hospital</h3>
                  <p className="text-gray-700">{routeResult.hospitalName}</p>
                </div>
              )}

              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold text-gray-700 mb-2">AI Recommendations</h3>
                <p className="text-gray-600 text-sm">{routeResult.aiRecommendation || 'No additional recommendations at this time.'}</p>
              </div>

              <button
                type="button"
                onClick={startBooking}
                className="mt-4 w-full bg-primary text-white font-semibold py-3 rounded-lg hover:opacity-90"
              >
                Book Ambulance Now
              </button>
            </div>
          )}

          {bookingStep === 'confirm' && routeResult && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-primary">Confirm Booking</h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Ambulance Type</label>
                  <select
                    value={ambulanceType}
                    onChange={(e) => setAmbulanceType(e.target.value)}
                    className="input-field"
                  >
                    <option value="BLS">Basic Life Support (BLS)</option>
                    <option value="ALS">Advanced Life Support (ALS)</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Contact Name</label>
                    <input className="input-field" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Patient/Attendant Name" />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Contact Phone</label>
                    <input className="input-field" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="Phone Number" />
                  </div>
                </div>
                <div className="bg-gray-50 border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 font-semibold">Estimated Fare</span>
                    <span className="text-2xl font-bold text-primary">₹ {calculatedFare ?? '--'}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Based on distance, time, priority, and selected ambulance type.</p>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={confirmBooking}
                    className="bg-emergency text-white font-semibold px-4 py-2 rounded-lg hover:opacity-90"
                    disabled={!contactPhone || !contactName}
                  >
                    Confirm and Dispatch
                  </button>
                  <button type="button" className="text-gray-600 hover:underline" onClick={() => setBookingStep('idle')}>Back</button>
                </div>
              </div>
            </div>
          )}

          {bookingStep === 'tracking' && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-primary">Live Tracking</h3>
              <div className="bg-green-50 border border-green-300 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-700">Ambulance ETA to pickup</span>
                  <span className="text-2xl font-bold text-green-700">{vehicleETA ?? '--'} min</span>
                </div>
                <div className="mt-2 text-sm text-gray-700">
                  Location: {vehiclePos ? `${vehiclePos.lat.toFixed(5)}, ${vehiclePos.lon.toFixed(5)}` : 'Locating...'}
                </div>
              </div>
              <div className="h-56 w-full bg-gray-100 border rounded-lg flex items-center justify-center text-gray-500">
                {/* Map placeholder; integrate Google Maps JS if key configured */}
                Map will appear here
              </div>
              <div className="bg-white border rounded-lg p-4">
                <div className="font-semibold text-gray-700">Driver/EMT Contact</div>
                <div className="text-gray-700">{driverInfo ? `${driverInfo.name} • ${driverInfo.phone}` : 'Assigning...'}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AmbulanceRouting

