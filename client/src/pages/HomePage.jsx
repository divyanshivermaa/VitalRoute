import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Layout/Header'
import NLPSearchBar from '../components/Search/NLPSearchBar'

const HomePage = () => {
  const [specialty, setSpecialty] = useState(null)
  const navigate = useNavigate()

  const handleSearch = async (query, matchedSpecialty) => {
    // Store the specialty for route optimization
    if (matchedSpecialty) {
      setSpecialty(matchedSpecialty)
    }
  }

  const handleSpecialtyMatch = (matchedSpecialty) => {
    setSpecialty(matchedSpecialty)
  }

  const handleStartRouting = () => {
    navigate('/routing')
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
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Instantly optimize ambulance routes and intelligently analyze symptoms for better patient outcomes.
          </p>
        </div>

        {/* Primary CTA and Search Bar */}
        <div className="flex flex-col items-center space-y-8 mb-12">
          {/* Primary CTA Button */}
          <button
            onClick={handleStartRouting}
            className="bg-accent text-white font-bold py-4 px-8 rounded-lg shadow-lg hover:bg-accent-dark transform hover:scale-105 transition-all duration-200 text-lg"
          >
            Start AI Route Optimization
          </button>

          {/* NLP Search Bar */}
          <div className="w-full flex justify-center">
            <NLPSearchBar 
              onSearch={handleSearch}
              onSpecialtyMatch={handleSpecialtyMatch}
            />
          </div>

          {/* Emergency Link */}
          <div className="mt-4">
            <a
              href="tel:108"
              className="text-emergency hover:text-emergency-dark font-semibold text-sm underline transition-colors"
            >
              Emergency? Call Dispatch Now.
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* AI Routing Feature */}
            <div className="text-center">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {/* Map pin */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  {/* Network/route lines representing AI optimization */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12h14M12 5l7 7-7 7" />
                  {/* Microchip/AI indicator */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 8h1M8 12h1M8 16h1M15 8h1M15 12h1M15 16h1" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">AI Routing</h3>
              <p className="text-gray-600">
                Intelligent route optimization considering traffic, distance, hospital bed availability, and capacity.
              </p>
            </div>

            {/* Emergency Response Feature */}
            <div className="text-center">
              <div className="w-16 h-16 bg-emergency/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-emergency" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {/* Ambulance vehicle body */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12h18M3 12v8a1 1 0 001 1h16a1 1 0 001-1v-8M3 12l2-8h14l2 8" />
                  {/* Ambulance cross/medical symbol */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v8M8 12h8" />
                  {/* Speedometer/urgency indicators (speed lines) */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 5l-2 2M19 19l-2-2M5 5l2 2M5 19l2-2" />
                  {/* ECG/heartbeat trace */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 16h2v-2h2v2h2v-2h2v2h2" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">Emergency Response</h3>
              <p className="text-gray-600">
                Fast emergency dispatch with real-time ambulance tracking and allocation.
              </p>
            </div>

            {/* NLP Analysis Feature */}
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {/* Speech bubble */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  {/* Medical plus sign */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v8M8 12h8" />
                  {/* Brain/microchip/intelligence indicator (circuit lines) */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h2v2H7zM15 7h2v2h-2zM7 15h2v2H7zM15 15h2v2h-2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 9h6M9 15h6" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">NLP Analysis</h3>
              <p className="text-gray-600">
                Natural language symptom analysis with intelligent specialty matching.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
