import React from 'react'

const RecommendationCard = ({ hospital, onSelect }) => {
  return (
    <div
      className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md cursor-pointer transition"
      onClick={() => onSelect(hospital)}
    >
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-lg font-semibold text-primary">{hospital.name}</h4>
        <span className={`px-2 py-1 rounded text-xs font-semibold ${
          hospital.matchLevel === 'High' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
        }`}>
          {hospital.matchLevel}
        </span>
      </div>
      <div className="text-sm text-gray-600 mb-2">
        <span className="font-medium">Specialties:</span> {hospital.specialties?.join(', ')}
      </div>
      <div className="text-sm text-gray-700">
        <span className="font-medium">Distance:</span> {hospital.distance} km
      </div>
    </div>
  )
}

export default RecommendationCard


