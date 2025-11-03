const RouteSummary = ({ routeData }) => {
  if (!routeData || !routeData.hospitalName) {
    return null
  }

  return (
    <div className="w-full max-w-4xl bg-white rounded-xl shadow-2xl p-6 border-2 border-accent/20">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-primary">Route Optimized</h2>
        <div className="flex items-center space-x-2 text-accent">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-semibold">Confirmed</span>
        </div>
      </div>

      {/* ETA Display - Prominently in Accent Color */}
      <div className="bg-accent/10 border-2 border-accent rounded-lg p-6 mb-6">
        <div className="flex items-center justify-center space-x-4">
          <div className="text-center">
            <p className="text-gray-600 text-sm font-medium mb-2">Estimated Arrival</p>
            <div className="flex items-baseline space-x-2">
              <span className="text-5xl font-bold text-accent">
                {routeData.estimatedTimeMinutes || routeData.estimatedTime || 'N/A'}
              </span>
              <span className="text-2xl text-accent font-semibold">min</span>
            </div>
          </div>
        </div>
      </div>

      {/* Route Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Hospital Information */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-primary mb-1">Destination Hospital</h3>
              <p className="text-gray-700 font-medium">{routeData.hospitalName}</p>
              {routeData.details?.hospital?.icuBedsAvailable !== undefined && (
                <p className="text-sm text-gray-600 mt-1">
                  {routeData.details.hospital.icuBedsAvailable} ICU beds available
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Ambulance Information */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="w-12 h-12 bg-emergency rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-primary mb-1">Assigned Ambulance</h3>
              <p className="text-gray-700 font-medium">{routeData.ambulanceId}</p>
              {routeData.details?.ambulance?.distance && (
                <p className="text-sm text-gray-600 mt-1">
                  {routeData.details.ambulance.distance} km from patient
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Additional Details */}
      {routeData.details && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            {routeData.details.hospital?.distance && (
              <div>
                <span className="text-gray-600">Distance to Hospital:</span>
                <span className="ml-2 font-semibold text-primary">
                  {routeData.details.hospital.distance} km
                </span>
              </div>
            )}
            {routeData.details.totalDistance && (
              <div>
                <span className="text-gray-600">Total Distance:</span>
                <span className="ml-2 font-semibold text-primary">
                  {routeData.details.totalDistance} km
                </span>
              </div>
            )}
            {routeData.details.hospital?.score && (
              <div>
                <span className="text-gray-600">Route Score:</span>
                <span className="ml-2 font-semibold text-accent">
                  {routeData.details.hospital.score}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default RouteSummary

