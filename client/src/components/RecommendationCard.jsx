import React from 'react'

const RecommendationCard = ({ hospital, onSelect }) => {
  return (
    <div
      className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md cursor-pointer transition"
      onClick={() => onSelect(hospital)}
    >
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-lg font-semibold text-primary">{hospital.name}</h4>
        <div className="flex items-center space-x-2">
          {typeof hospital.rating === 'number' && (
            <span className="px-2 py-1 rounded text-xs font-semibold bg-blue-50 text-blue-800">
              {hospital.rating.toFixed(1)} / 5.0
            </span>
          )}
        </div>
      </div>
      <div className="text-sm text-gray-600 mb-2">
        <span className="font-medium">Specialties:</span> {hospital.specialties?.join(', ')}
      </div>
      <div className="text-sm text-gray-700 flex items-center justify-between">
        <span><span className="font-medium">Distance:</span> {hospital.distance} km</span>
        {(hospital.beds && (hospital.beds.general != null || hospital.beds.icu != null)) && (
          <span className="text-xs text-green-700 bg-green-50 px-2 py-1 rounded">
            {(hospital.beds.general != null) ? `${hospital.beds.general} General` : ''}{(hospital.beds.general != null && hospital.beds.icu != null) ? ', ' : ''}{(hospital.beds.icu != null) ? `${hospital.beds.icu} ICU` : ''}
          </span>
        )}
      </div>
    </div>
  )
}

export default RecommendationCard


