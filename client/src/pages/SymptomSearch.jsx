import { useState } from 'react'
import { symptomSearchService } from '../services/api'

const SymptomSearch = () => {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setError(null)
    setResults(null)

    try {
      const response = await symptomSearchService.searchSymptoms(query)
      setResults(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search symptoms. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const exampleQueries = [
    "I have a sharp pain in my chest",
    "Patient experiencing difficulty breathing",
    "High fever with body aches",
    "Severe headache and nausea"
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-primary mb-2">NLP Symptom Search</h1>
        <p className="text-gray-600 text-lg">Describe symptoms in natural language for intelligent analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Search Section */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-2xl font-bold text-primary mb-6">Search Symptoms</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Describe Symptoms
                </label>
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="input-field"
                  rows="6"
                  placeholder="Enter symptoms in natural language...&#10;&#10;Example: 'I have been experiencing severe chest pain and shortness of breath for the past hour'"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="btn-accent w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Analyzing...' : 'Search Symptoms'}
              </button>
            </form>

            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}

            <div className="mt-6 pt-6 border-t">
              <h3 className="font-semibold text-gray-700 mb-3">Example Queries</h3>
              <div className="space-y-2">
                {exampleQueries.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => setQuery(example)}
                    className="w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-gray-700"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-2xl font-bold text-primary mb-6">Analysis Results</h2>
            {!results && !loading && (
              <div className="text-center text-gray-500 py-12">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p>Enter symptoms to get intelligent analysis and recommendations</p>
              </div>
            )}

            {loading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
                <p className="mt-4 text-gray-600">Analyzing symptoms with NLP...</p>
              </div>
            )}

            {results && (
              <div className="space-y-6">
                {/* Main Summary/Concerns Block */}
                {(results.summaryTitle || results.briefSummary) && (
                  <div className="bg-teal-50/70 border border-teal-200 rounded-lg p-5">
                    <h3 className="font-bold text-[#0A2540] mb-3">{results.summaryTitle || 'Potential Concerns'}</h3>
                    {Array.isArray(results.briefSummary) && results.briefSummary.length > 0 && (
                      <ul className="list-disc pl-6 text-gray-700 space-y-2">
                        {results.briefSummary.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {/* Critical Alert/Advice Block: show only when severity is High or Critical */}
                {(results.severity === 'High' || results.severity === 'Critical') && (
                  <div className="flex items-start gap-3 bg-[#E74C3C] text-white rounded-lg p-4 shadow-sm">
                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.721-1.36 3.486 0l6.518 11.591c.75 1.334-.213 2.985-1.743 2.985H3.482c-1.53 0-2.493-1.651-1.743-2.985L8.257 3.1zM11 14a1 1 0 10-2 0 1 1 0 002 0zm-1-2a1 1 0 01-1-1V8a1 1 0 112 0v3a1 1 0 01-1 1z" clipRule="evenodd" />
                    </svg>
                    <p className="font-semibold">Yes, advise seeking professional help immediately.</p>
                  </div>
                )}

                {/* Possible Reasons Block */}
                {Array.isArray(results.possibleReasons) && results.possibleReasons.length > 0 && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Possible reasons</h4>
                    <p className="text-sm text-gray-700">{results.possibleReasons.join(', ')}</p>
                  </div>
                )}
                {/* Matching Diseases from CSV Data */}
                {results.matchingDiseases && results.matchingDiseases.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                      <svg className="w-5 h-5 mr-2" style={{ color: '#00C2A8' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Matching Diseases ({results.matchingDiseases.length})
                    </h3>
                    <div className="space-y-4">
                      {results.matchingDiseases.map((disease, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-3">
                            <h4 className="font-semibold text-primary text-lg">{disease.name}</h4>
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              disease.matchPercentage >= 75 ? 'bg-green-100 text-green-800' :
                              disease.matchPercentage >= 50 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {disease.matchPercentage}% Match
                            </span>
                          </div>
                          
                          {disease.description && (
                            <p className="text-gray-700 mb-3 text-sm leading-relaxed">{disease.description}</p>
                          )}
                          
                          {disease.symptoms && disease.symptoms.length > 0 && (
                            <div className="mb-3">
                              <h5 className="font-medium text-gray-700 mb-2 text-sm">Symptoms:</h5>
                              <div className="flex flex-wrap gap-2">
                                {disease.symptoms.map((symptom, idx) => (
                                  <span
                                    key={idx}
                                    className={`px-2 py-1 rounded text-xs font-medium ${
                                      disease.matchedSymptoms && disease.matchedSymptoms.includes(symptom)
                                        ? 'bg-teal-100 text-teal-700 border border-teal-200'
                                        : 'bg-gray-50 text-gray-600'
                                    }`}
                                  >
                                    {symptom.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                    {disease.matchedSymptoms && disease.matchedSymptoms.includes(symptom) && ' ✓'}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {disease.precautions && disease.precautions.length > 0 && (
                            <div>
                              <h5 className="font-medium text-gray-700 mb-2 text-sm">Recommended Precautions:</h5>
                              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                                {disease.precautions.map((precaution, idx) => (
                                  <li key={idx}>{precaution}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Identified Symptoms */}
                {results.identifiedSymptoms && results.identifiedSymptoms.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                      <svg className="w-5 h-5 mr-2" style={{ color: '#00C2A8' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Identified Symptoms
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {results.identifiedSymptoms.map((symptom, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 rounded-full text-sm font-medium"
                          style={{ backgroundColor: '#CCF5EE', color: '#116a5f' }}
                        >
                          {symptom}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Severity Assessment */}
                {results.severity && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-700 mb-2">Severity Assessment</h3>
                    <div className="flex items-center space-x-4">
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                        results.severity === 'Critical' ? 'bg-emergency text-white' :
                        results.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                        results.severity === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {results.severity}
                      </span>
                      <span className="text-gray-600">{results.severityExplanation}</span>
                    </div>
                  </div>
                )}

                {/* Recommended Facilities */}
                {results.recommendedFacilities && results.recommendedFacilities.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-emergency" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      Recommended Medical Facilities
                    </h3>
                    <div className="space-y-3">
                      {results.recommendedFacilities.map((facility, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-primary">{facility.name}</h4>
                            {facility.suitability && (
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                facility.suitability === 'High' ? 'bg-green-100 text-green-800' :
                                facility.suitability === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {facility.suitability} Match
                              </span>
                            )}
                          </div>
                          {facility.specialties && (
                            <p className="text-sm text-gray-600 mb-2">
                              Specialties: {facility.specialties.join(', ')}
                            </p>
                          )}
                          {facility.reason && (
                            <p className="text-sm text-gray-700">{facility.reason}</p>
                          )}
                          {facility.distance && (
                            <p className="text-sm text-accent font-medium mt-2">
                              {facility.distance} km away
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggested Actions */}
                {results.suggestedActions && results.suggestedActions.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                      Suggested Actions
                    </h3>
                    <ul className="space-y-2">
                      {results.suggestedActions.map((action, index) => (
                        <li key={index} className="flex items-start space-x-3">
                          <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold mt-0.5">
                            {index + 1}
                          </span>
                          <span className="text-gray-700">{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* NLP Insights */}
                {results.insights && (
                  <div className="bg-accent/5 border border-accent/20 rounded-lg p-4">
                    <h3 className="font-semibold text-primary mb-2">AI Insights</h3>
                    <p className="text-gray-700 text-sm">{results.insights}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SymptomSearch

