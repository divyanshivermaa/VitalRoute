import React from 'react';

const RecommendationCard = ({ hospital = {}, onSelect = () => {} }) => {
  // Ensure we have valid hospital data
  if (!hospital || Object.keys(hospital).length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <p className="text-gray-500">No hospital data available</p>
      </div>
    );
  }
  // Format the specialties from the API response
  const formatSpecialties = () => {
    try {
      // First try to use the Specialty field directly
      if (hospital?.Specialty && hospital.Specialty !== '0' && hospital.Specialty !== 'General Hospital') {
        return hospital.Specialty;
      }
      
      // Fall back to other fields if needed
      const specialties = [];
      const discipline = hospital?.Discipline_Systems_of_Medicine || hospital?.discipline;
      const careType = hospital?.Hospital_Care_Type || hospital?.care_type;
      
      if (discipline && discipline !== '0' && discipline !== 'undefined' && discipline !== 'General Hospital') {
        specialties.push(discipline);
      }
      if (careType && careType !== '0' && careType !== 'undefined' && careType !== 'General Hospital') {
        specialties.push(careType);
      }
      return specialties.length > 0 ? specialties.join(', ') : 'General Hospital';
    } catch (error) {
      console.error('Error formatting specialties:', error);
      return 'General Hospital';
    }
  };

  // Format address
  const formatAddress = () => {
    try {
      const addressParts = [
        hospital?.Address_Original_First_Line,
        hospital?.District,
        hospital?.State,
        hospital?.Pincode
      ].filter(part => part && part !== 'undefined');
      
      return addressParts.length > 0 ? addressParts.join(', ') : 'Address not available';
    } catch (error) {
      console.error('Error formatting address:', error);
      return 'Address not available';
    }
  };

  return (
    <div
      className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md cursor-pointer transition"
      onClick={() => onSelect(hospital)}
    >
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-lg font-semibold text-primary">{hospital.Hospital_Name || 'Hospital'}</h4>
        <div className="flex items-center space-x-2">
          {hospital.pincode_match && (
            <span className="px-2 py-1 rounded text-xs font-semibold bg-green-50 text-green-800">
              Same Pincode
            </span>
          )}
          {hospital.area_match && !hospital.pincode_match && (
            <span className="px-2 py-1 rounded text-xs font-semibold bg-yellow-50 text-yellow-800">
              Same Area
            </span>
          )}
          {hospital.nearby_fallback && (
            <span className="px-2 py-1 rounded text-xs font-semibold bg-orange-50 text-orange-800">
              Nearby
            </span>
          )}
          <span className="px-2 py-1 rounded text-xs font-semibold bg-blue-50 text-blue-800">
            {hospital.Hospital_Category || 'General'}
          </span>
        </div>
      </div>
      
      <div className="text-sm text-gray-600 mb-1">
        <span className="font-medium">Specialty:</span> {formatSpecialties()}
      </div>
      
      {hospital.Contact && hospital.Contact !== 'Not Available' && (
        <div className="text-sm text-gray-600 mb-1">
          <span className="font-medium">Contact:</span> {hospital.Contact}
        </div>
      )}
      
      {hospital.Address_Original_First_Line && (
        <div className="text-xs text-gray-500 mb-2 truncate">
          {formatAddress()}
        </div>
      )}
      
      <div className="text-sm text-gray-700 flex items-center justify-between">
        <span><span className="font-medium">Distance:</span> {hospital.real_distance_km?.toFixed(2) || hospital.distance_km?.toFixed(2) || 'N/A'} km</span>
        <div className="flex space-x-2">
          <span className="text-xs text-green-700 bg-green-50 px-2 py-1 rounded">
            {hospital.general_beds_free || 0} General
          </span>
          <span className="text-xs text-red-700 bg-red-50 px-2 py-1 rounded">
            {hospital.icu_beds_free || 0} ICU
          </span>
        </div>
      </div>
      
      {hospital.Emergency_Num && hospital.Emergency_Num !== '0' && (
        <div className="mt-2 text-xs text-red-600 font-medium">
          Emergency: {hospital.Emergency_Num}
        </div>
      )}
    </div>
  );
};

export default RecommendationCard;
