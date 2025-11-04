import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const RouteRequestPage = () => {
  const navigate = useNavigate();
  
  // State for display and calculation
  const [displayLocation, setDisplayLocation] = useState('Fetching Location...');
  const [userLat, setUserLat] = useState(null);
  const [userLon, setUserLon] = useState(null);
  const [pincode, setPincode] = useState('');
  const [useDeviceLocation, setUseDeviceLocation] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [destination, setDestination] = useState('');

  // Simple reverse geocoding simulation based on coordinates
  const reverseGeocode = (lat, lon) => {
    // This is a simplified simulation - in a real app, you'd use a geocoding service
    if (lat >= 28.6 && lat <= 28.8 && lon >= 77.3 && lon <= 77.5) {
      return 'Ghaziabad, UP';
    } else if (lat >= 28.5 && lat <= 28.7 && lon >= 77.1 && lon <= 77.3) {
      return 'Noida, UP';
    } else if (lat >= 28.4 && lat <= 28.7 && lon >= 77.0 && lon <= 77.2) {
      return 'Delhi';
    }
    return 'Current Location';
  };

  // Get user's current location
  useEffect(() => {
    if (!useDeviceLocation) {
      setDisplayLocation('');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setIsLoading(false);
      return;
    }

    const handleSuccess = (position) => {
      const { latitude, longitude } = position.coords;
      setUserLat(latitude);
      setUserLon(longitude);
      
      // Simulate reverse geocoding
      const locationName = reverseGeocode(latitude, longitude);
      setDisplayLocation(locationName);
      setIsLoading(false);
    };

    const handleError = (error) => {
      console.error('Error getting location:', error);
      setError('Unable to retrieve your location');
      setDisplayLocation('');
      setIsLoading(false);
    };

    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    });
  }, [useDeviceLocation]);

  const handlePincodeChange = (e) => {
    setPincode(e.target.value);
  };

  const handleDestinationChange = (e) => {
    setDestination(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!destination) {
      setError('Please enter a destination');
      return;
    }

    try {
      const response = await fetch('/api/route/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userLat,
          userLon,
          pincode,
          destination,
          // Add any other required fields
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to optimize route');
      }

      const data = await response.json();
      // Handle the response, e.g., navigate to results page
      navigate('/route-results', { state: { routeData: data } });
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to process your request. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-2xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Request Ambulance Route</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="origin">
              Origin Location
            </label>
            <div className="flex items-center mb-2">
              <input
                type="checkbox"
                id="useDeviceLocation"
                checked={useDeviceLocation}
                onChange={(e) => setUseDeviceLocation(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor="useDeviceLocation" className="text-sm text-gray-600">
                Use my current location
              </label>
            </div>
            
            {useDeviceLocation ? (
              <input
                type="text"
                id="origin"
                value={isLoading ? 'Fetching location...' : displayLocation || 'Location not available'}
                readOnly
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-gray-100"
              />
            ) : (
              <input
                type="text"
                id="origin"
                value={displayLocation}
                onChange={(e) => setDisplayLocation(e.target.value)}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter your location"
              />
            )}
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="pincode">
              Pincode (Optional)
            </label>
            <input
              type="text"
              id="pincode"
              value={pincode}
              onChange={handlePincodeChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Enter pincode"
              maxLength="6"
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="destination">
              Destination
            </label>
            <input
              type="text"
              id="destination"
              value={destination}
              onChange={handleDestinationChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Enter destination address or hospital name"
              required
            />
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : 'Find Best Route'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RouteRequestPage;
