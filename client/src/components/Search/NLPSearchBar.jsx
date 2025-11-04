import { useState } from 'react'

const NLPSearchBar = ({ onSearch, onSpecialtyMatch }) => {
  const [query, setQuery] = useState('')
  const [specialty, setSpecialty] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    
    try {
      // First, match specialty
      const specialtyResponse = await fetch('/api/match_specialty', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symptom: query }),
      })

      const specialtyData = await specialtyResponse.json()
      
      if (specialtyData.success) {
        setSpecialty(specialtyData.specialty)
        if (onSpecialtyMatch) {
          onSpecialtyMatch(specialtyData.specialty)
        }
      }

      // Then trigger search
      if (onSearch) {
        onSearch(query, specialtyData.specialty)
      }
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const clearSpecialty = () => {
    setSpecialty(null)
    setQuery('')
  }

  return (
    <div className="w-full max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Specialty Tag Display */}
        {specialty && (
          <div className="flex items-center justify-between bg-accent/10 border-2 border-accent rounded-lg px-4 py-2">
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-medium text-gray-700">Detected Specialty:</span>
              <span className="bg-accent text-white px-3 py-1 rounded-full text-sm font-semibold">
                {specialty}
              </span>
            </div>
            <button
              type="button"
              onClick={clearSpecialty}
              className="text-accent hover:text-accent-dark transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe symptoms in natural language (e.g., chest pain, numbness)..."
            className="w-full px-6 py-4 pr-14 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-gray-900 placeholder-gray-500"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-accent text-white p-2 rounded-lg hover:bg-accent-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            )}
          </button>
        </div>

        {/* Example queries */}
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="text-gray-500">Examples:</span>
          <button
            type="button"
            onClick={() => setQuery('chest pain')}
            className="text-accent hover:text-accent-dark underline"
          >
            chest pain
          </button>
          <span className="text-gray-400">•</span>
          <button
            type="button"
            onClick={() => setQuery('numbness in arm')}
            className="text-accent hover:text-accent-dark underline"
          >
            numbness
          </button>
          <span className="text-gray-400">•</span>
          <button
            type="button"
            onClick={() => setQuery('difficulty breathing')}
            className="text-accent hover:text-accent-dark underline"
          >
            breathing
          </button>
        </div>
      </form>
    </div>
  )
}

export default NLPSearchBar

