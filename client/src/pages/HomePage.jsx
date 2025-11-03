import { useState } from 'react'
import Header from '../components/Layout/Header'
import SOSButton from '../components/Emergency/SOSButton'
import NLPSearchBar from '../components/Search/NLPSearchBar'
import RouteSummary from '../components/Emergency/RouteSummary'

const HomePage = () => {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [specialty, setSpecialty] = useState(null)

  const handleSOSClick = async () => {
    setLoading(true)
    setResults(null)

    try {
      // Get user's location (in production, this would use geolocation API)
      // For now, using default coordinates
      const patientLatitude = 37.7750
      const patientLongitude = -122.4180

      const response = await fetch('/api/route/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patientLatitude,
          patientLongitude,
          requiredSpecialty: specialty,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setResults(data)
      } else {
        console.error('Route optimization failed:', data.message)
      }
    } catch (error) {
      console.error('Error optimizing route:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (query, matchedSpecialty) => {
    // Store the specialty for route optimization
    if (matchedSpecialty) {
      setSpecialty(matchedSpecialty)
    }

    // Optionally trigger route optimization with specialty
    if (matchedSpecialty) {
      // Could automatically trigger route optimization here
      // or wait for SOS button click
    }
  }

  const handleSpecialtyMatch = (matchedSpecialty) => {
    setSpecialty(matchedSpecialty)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <Header />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-primary mb-4">
            AI-Powered Healthcare Logistics
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get instant route optimization and intelligent symptom analysis
          </p>
        </div>

        {/* SOS Button and Search Bar */}
        <div className="flex flex-col items-center space-y-12 mb-12">
          {/* SOS Emergency Button */}
          <div className="w-full flex justify-center">
            <SOSButton onClick={handleSOSClick} />
          </div>

          {/* NLP Search Bar */}
          <div className="w-full flex justify-center">
            <NLPSearchBar 
              onSearch={handleSearch}
              onSpecialtyMatch={handleSpecialtyMatch}
            />
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-accent mb-4"></div>
              <p className="text-gray-600 font-medium">Optimizing route...</p>
            </div>
          </div>
        )}

        {/* Route Summary - Conditional Rendering */}
        {results && results.hospitalName && (
          <div className="flex justify-center mt-12">
            <RouteSummary routeData={results} />
          </div>
        )}
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">AI Routing</h3>
              <p className="text-gray-600">
                Intelligent route optimization considering traffic, distance, and hospital capacity
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-emergency/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-emergency" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">Emergency Response</h3>
              <p className="text-gray-600">
                Fast emergency dispatch with real-time ambulance tracking and allocation
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">NLP Analysis</h3>
              <p className="text-gray-600">
                Natural language symptom analysis with intelligent specialty matching
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage

