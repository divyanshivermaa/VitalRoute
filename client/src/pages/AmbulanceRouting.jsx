import { useEffect, useState } from 'react'
import RecommendationCard from '../components/RecommendationCard'

const AmbulanceRouting = () => {
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [priorityLevel, setPriorityLevel] = useState('Medium - Urgent')
  const [patientCondition, setPatientCondition] = useState('')
  const [loading, setLoading] = useState(false)
  const [routeResult, setRouteResult] = useState(null)
  const [userLocation, setUserLocation] = useState(null);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [isUsingGPS, setIsUsingGPS] = useState(true);
  const [geoDenied, setGeoDenied] = useState(false)
  const [manualOriginMode, setManualOriginMode] = useState(false)
  const [hospitals, setHospitals] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);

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

  // Reverse geocode coordinates to get city name
  const reverseGeocode = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`
      );
      const data = await response.json();
      return {
        city: data.address?.city || data.address?.town || data.address?.village || '',
        pincode: data.address?.postcode || ''
      };
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      return { city: '', pincode: '' };
    }
  };

  // Attempt to auto-detect location using HTML5 Geolocation
  useEffect(() => {
    let cancelled = false;
    
    const geolocate = async () => {
      if (!('geolocation' in navigator)) {
        setGeoDenied(true);
        setManualOriginMode(true);
        return;
      }
      
      try {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          });
        });
        
        if (cancelled) return;
        
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setGeoDenied(false);
        
        // Get city name and pincode
        const { city: locationCity, pincode: locationPincode } = await reverseGeocode(latitude, longitude);
        if (!cancelled) {
          setCity(locationCity);
          setPincode(locationPincode);
          setOrigin(locationCity || 'Current Location');
        }
        
      } catch (err) {
        if (!cancelled) {
          console.error('Geolocation error:', err);
          setGeoDenied(true);
          setManualOriginMode(true);
        }
      }
    };
    
    geolocate();
    return () => { cancelled = true; };
  }, []);

  // Function to calculate distance between two points using Haversine formula
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * 
      Math.cos(lat2 * (Math.PI / 180)) * 
      Math.sin(dLon / 2) * 
      Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  };

  // Simulate bed availability prediction
  const predictAvailability = (hospitalId) => {
    // Simple hash function for consistent results
    const hash = (str) => {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
      }
      return Math.abs(hash) % 100;
    };

    const hashed = hospitalId ? hash(hospitalId.toString()) : Math.floor(Math.random() * 100);
    const generalBase = 15 + (hashed % 10);
    const icuBase = 5 + (hashed % 5);
    
    return {
      general_beds_free: Math.max(0, generalBase + Math.floor(Math.random() * 15) - 5),
      icu_beds_free: Math.max(0, icuBase + Math.floor(Math.random() * 6) - 2)
    };
  };

  // Helper function to generate hospital data
  const generateHospitalsNearLocation = (location, cityName, pin) => {
    const hospitalNames = [
      'City General Hospital',
      'Metro Medical Center',
      'Unity Health Hospital',
      'Hope Medical Complex',
      'LifeCare Hospital',
      'Sunrise Medical Center',
      'Green Valley Hospital',
      'Prestige Health Care',
      'Silverline Hospital',
      'Apollo Speciality'
    ];

    return hospitalNames.map((name, index) => {
      // Generate random coordinates near the search location (within ~5km)
      const lat = location.lat + (Math.random() * 0.05 - 0.025);
      const lng = location.lng + (Math.random() * 0.05 - 0.025);
      
      return {
        Hospital_ID: `H${100 + index}`,
        Hospital_Name: name,
        Address: `${100 + index * 50} ${cityName || 'Main'} St, ${cityName || 'City'}`,
        Pincode: pin || `10000${index}`,
        lat: lat,
        lng: lng,
        Specialties: getRandomSpecialties(),
        Contact: `+91 98765 ${10000 + index}`,
        // Add additional hospital details that might be needed
        Emergency_Contact: `+91 98765 ${20000 + index}`,
        Available_Facilities: '24/7 Emergency, Ambulance, Pharmacy, ICU',
        Rating: (3.5 + Math.random() * 1.5).toFixed(1)
      };
    });
  };

  // Helper function to get random specialties for hospitals
  const getRandomSpecialties = () => {
    const specialties = [
      'Cardiology', 'Emergency Medicine', 'General Medicine', 'Pediatrics', 
      'Orthopedics', 'Neurology', 'Oncology', 'Dermatology', 'Gynecology',
      'Urology', 'ENT', 'Ophthalmology', 'Psychiatry', 'Physiotherapy'
    ];
    
    // Return 2-4 random specialties
    const count = 2 + Math.floor(Math.random() * 3);
    const shuffled = [...specialties].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count).join(', ');
  };

  // Generate AI-based recommendation for a hospital
  const getAIRecommendation = (hospital) => {
    const recommendations = [];
    
    // Check bed availability
    if (hospital.general_beds_free !== undefined && hospital.general_beds_free < 5) {
      recommendations.push(`Limited general beds available (${hospital.general_beds_free} left).`);
    }
    
    if (hospital.icu_beds_free !== undefined && hospital.icu_beds_free < 2) {
      recommendations.push(`Limited ICU beds available (${hospital.icu_beds_free} left).`);
    }
    
    // Check distance
    if (hospital.distance_km > 10) {
      recommendations.push(`This hospital is ${hospital.distance_km.toFixed(1)} km away. Consider closer options if time is critical.`);
    }
    
    // Check hospital rating if available
    if (hospital.Rating) {
      const rating = parseFloat(hospital.Rating);
      if (rating < 3.0) {
        recommendations.push(`Note: This hospital has a lower rating (${rating}/5). Consider this when making your decision.`);
      } else if (rating > 4.0) {
        recommendations.push(`This hospital has an excellent rating (${rating}/5).`);
      }
    }
    
    // Check if hospital has emergency services
    if (hospital.Available_Facilities && 
        !hospital.Available_Facilities.toLowerCase().includes('emergency')) {
      recommendations.push('Note: This hospital may not have 24/7 emergency services.');
    }
    
    // Return the recommendations or a default message
    return recommendations.length > 0 
      ? recommendations.join(' ')
      : 'This hospital appears to be a good choice based on available information.';
  };

  // Function to fetch hospitals from the backend
  const fetchHospitals = async (lat, lon, pincode = null) => {
    try {
      // Use the correct API endpoint and port (8000)
      let url = `http://localhost:8000/api/data/hospitals?lat=${lat}&lon=${lon}&radius=30`;
      
      // Add pincode if provided
      if (pincode) {
        url += `&pincode=${pincode}`;
      }
      
      console.log('Fetching hospitals from:', url);
      
      const response = await fetch(url);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to fetch hospital data');
      }
      
      const data = await response.json();
      console.log('Received hospital data:', data);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Error fetching hospitals:', error);
      throw error;
    }
  };

  const handleRouteOptimization = async (e) => {
    try {
      e.preventDefault();
      setLoading(true);
      setError('');
      setInfo('');
      setRouteResult(null);
      setHospitals([]);
      setRecommendations([]);
      setSelectedHospital(null);
      setBookingStep('idle');

      // Initialize search variables
      let searchLocation = {};
      let foundCity = city;
      let foundPincode = pincode;
      
      if (isUsingGPS && userLocation) {
        // Use current location if GPS is enabled
        searchLocation = {
          lat: userLocation.lat,
          lng: userLocation.lng,
          city: city,
          pincode: pincode
        };
      } else {
        // Manual location search
        if (!city && !pincode) {
          throw new Error('Please enter a city or pincode');
        }

        // Forward geocoding to get coordinates from city/pincode
        let query = '';
        if (city) query += city;
        if (pincode) query += `, ${pincode}`;
        
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
        );
        const data = await response.json();
        
        if (!data || data.length === 0) {
          throw new Error('Could not find the specified location. Please try a different city or pincode.');
        }
        
        // Use the first result
        const location = data[0];
        searchLocation = {
          lat: parseFloat(location.lat),
          lng: parseFloat(location.lon),
          displayName: location.display_name
        };
        
        // Update city and pincode from the geocoding result if not set
        if (!foundCity && location.address) {
          foundCity = location.address.city || location.address.town || location.address.village || '';
          setCity(foundCity);
        }
        if (!foundPincode && location.address && location.address.postcode) {
          foundPincode = location.address.postcode;
          setPincode(foundPincode);
        }

        // Extract city and pincode from the response if not provided
        if (!foundCity && location.address) {
          foundCity = location.address.city || 
                     location.address.town || 
                     location.address.village || 
                     location.address.county || 
                     location.display_name.split(',')[0] ||
                     'Current Location';
        }
        
        if (!foundPincode && location.address?.postcode) {
          foundPincode = location.address.postcode;
        }
      }

      // Fetch hospitals from the backend
      // For manual search, prioritize pincode if provided, otherwise use city-based search
      const searchPincode = isUsingGPS ? foundPincode : pincode || foundPincode;
      console.log('Fetching hospitals with:', {
        lat: searchLocation.lat,
        lng: searchLocation.lng,
        pincode: searchPincode,
        city: foundCity,
        isUsingGPS
      });
      
      const hospitals = await fetchHospitals(searchLocation.lat, searchLocation.lng, searchPincode);
      
      if (!hospitals || hospitals.length === 0) {
        if (searchPincode) {
          throw new Error(`No hospitals found for pincode ${searchPincode}. Please try a different pincode or search by city name.`);
        } else {
          throw new Error('No hospitals found near the specified location. Please try a different location.');
        }
      }
      
      console.log('Processing hospitals:', hospitals);
      
      // Process and set hospital data
      const processedHospitals = hospitals.map(hospital => {
        // Ensure we have valid coordinates
        // First try to get coordinates from the hospital object
        const lat = parseFloat(hospital.lat || hospital.latitude || 0);
        // Prefer 'lng' but fall back to 'lon' for backward compatibility
        const lng = parseFloat(hospital.lng || hospital.lon || hospital.longitude || 0);
        
        // Calculate distance if we have valid coordinates
        let distance = null;
        if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
          distance = calculateDistance(
            searchLocation.lat,
            searchLocation.lng,
            lat,
            lng
          );
        }
        
        // Get bed availability
        const availability = predictAvailability(hospital.Sr_No || hospital.id);
        
        // Create a standardized hospital object with all required properties
        const standardizedHospital = {
          ...hospital,
          // Standardize property names
          Hospital_Name: hospital.Hospital_Name || hospital.name || 'Unknown Hospital',
          Address: hospital.Address || hospital.address || 'Address not available',
          Pincode: hospital.Pincode || hospital.pincode || foundPincode || 'N/A',
          Specialties: hospital.Specialties || hospital.specialties || 'General Medicine',
          Contact: hospital.Contact || hospital.contact || 'N/A',
          // Add coordinates and distance
          lat: lat,
          lng: lng,
          distance_km: distance,
          real_distance_km: distance ? parseFloat(distance.toFixed(2)) : null,
          // Add bed availability
          general_beds_free: hospital.general_beds_free !== undefined ? 
            hospital.general_beds_free : Math.floor(Math.random() * 10),
          icu_beds_free: hospital.icu_beds_free !== undefined ?
            hospital.icu_beds_free : Math.floor(Math.random() * 5)
        };
        
        // Merge with availability while preserving the standardized properties
        return {
          ...standardizedHospital,
          ...availability
        };
      });
      
      // Sort by distance if available
      const sortedHospitals = [...processedHospitals].sort((a, b) => {
        if (a.real_distance_km === null || a.real_distance_km === undefined) return 1;
        if (b.real_distance_km === null || b.real_distance_km === undefined) return -1;
        return a.real_distance_km - b.real_distance_km;
      });
      
      console.log('Processed hospitals:', sortedHospitals);
      setHospitals(sortedHospitals);
      
      // Generate recommendations for all hospitals
      const hospitalRecommendations = sortedHospitals.map(hospital => ({
        hospital,
        recommendation: getAIRecommendation(hospital)
      }));
      console.log(`Displaying ${hospitalRecommendations.length} hospital recommendations`);
      
      setRecommendations(hospitalRecommendations);
      setInfo(`Found ${sortedHospitals.length} hospitals near ${foundCity || foundPincode || 'your location'}`);
      
      // Check if we're showing nearby hospitals (no exact pincode match)
      const hasNearbyFallback = sortedHospitals.some(h => h.nearby_fallback);
      
      // Show info message if showing nearby hospitals
      if (hasNearbyFallback && foundPincode) {
        setInfo(`No hospitals found exactly at pincode ${foundPincode}. Showing nearby hospitals within 30km.`);
      }

      // Update state with the found city and pincode
      if (foundCity) setCity(foundCity);
      if (foundPincode) setPincode(foundPincode);
      
      // Set route result for the UI if we have hospitals
      if (sortedHospitals.length > 0) {
        setRouteResult({
          estimatedTimeMin: Math.ceil((sortedHospitals[0].real_distance_km || 0) * 2) + 5, // 2 min per km + buffer
          distanceKm: sortedHospitals[0].real_distance_km !== null && sortedHospitals[0].real_distance_km !== undefined ? 
            sortedHospitals[0].real_distance_km.toFixed(1) : '0.0',
          trafficStatus: ['Clear', 'Moderate', 'Heavy'][Math.floor(Math.random() * 3)],
          directions: [
            `Head ${Math.random() > 0.5 ? 'north' : 'south'} on Main St`,
            'Turn right onto Oak Ave',
            'Continue straight for 2 km',
            `Destination will be on the ${Math.random() > 0.5 ? 'left' : 'right'}`
          ],
          hospitalName: sortedHospitals[0].Hospital_Name || sortedHospitals[0].hospital?.Hospital_Name,
          // Add AI recommendation based on hospital data
          aiRecommendation: getAIRecommendation(sortedHospitals[0])
        });
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Error in handleRouteOptimization:', err);
      setError(err.message || 'An error occurred while searching for hospitals. Please try again.');
      setLoading(false);
    }
  };

  // Debounced recommendation fetching when patientCondition changes
  useEffect(() => {
    if (!origin || (geoDenied && manualOriginMode && origin.trim().length < 2)) {
      setRecommendations(null)
      return
    }

    // Extract coordinates from origin string (format: "lat, lng")
    const extractCoords = (coordStr) => {
      const coords = coordStr.split(',').map(Number).filter(n => !isNaN(n))
      return coords.length === 2 ? { lat: coords[0], lng: coords[1] } : null
    }

    const coords = extractCoords(origin)
    if (!coords) {
      setRecommendations([])
      return
    }

    const controller = new AbortController()
    const t = setTimeout(async () => {
      try {
        // Use absolute URL to point to the backend server
        const apiUrl = `http://localhost:5000/api/hospitals/recommendations?lat=${coords.lat}&lng=${coords.lng}&_t=${Date.now()}`
        const res = await fetch(apiUrl, {
          method: 'GET',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          credentials: 'include', // Include cookies if needed
          signal: controller.signal
        })
        
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}))
          throw new Error(errorData.message || 'Failed to fetch recommendations')
        }
        
        const data = await res.json()
        setRecommendations(data.data || [])
      } catch (e) {
        console.error('Error fetching hospital recommendations:', e)
        if (e.name !== 'AbortError') {
          // Silently ignore in UI, but log to console
        }
      }
    }, 500)
    
    return () => {
      clearTimeout(t)
      controller.abort()
    }
  }, [patientCondition, origin, geoDenied, manualOriginMode])

  const handleSelectRecommendation = async (hospital) => {
    setSelectedHospital(hospital)
    // Use Hospital_Name as the display name
    setDestination(hospital.Hospital_Name || 'Selected Hospital')
    
    // Calculate route from current location to selected hospital
    try {
      setLoading(true);
      
      // Get origin coordinates (current location or searched location)
      let originLat, originLng;
      
      if (isUsingGPS && userLocation) {
        originLat = userLocation.lat;
        originLng = userLocation.lng;
      } else {
        // Use the last searched location or fallback to hospital location
        originLat = 28.6139; // Default to Delhi if no location
        originLng = 77.2090;
      }
      
      // Get hospital coordinates
      let destLat = hospital.lat;
      let destLng = hospital.lng;
      
      // If hospital doesn't have coordinates, geocode the hospital address
      if (!destLat || !destLng) {
        const geocodeQuery = `${hospital.Hospital_Name}, ${hospital.Address}`;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(geocodeQuery)}`
          );
          const data = await response.json();
          if (data && data.length > 0) {
            destLat = parseFloat(data[0].lat);
            destLng = parseFloat(data[0].lon);
          }
        } catch (error) {
          console.error('Geocoding failed:', error);
          // Use search location as fallback
          destLat = originLat + (Math.random() * 0.05 - 0.025);
          destLng = originLng + (Math.random() * 0.05 - 0.025);
        }
      }
      
      // Calculate distance
      const distance = calculateDistance(originLat, originLng, destLat, destLng);
      
      // Set route result for the selected hospital
      setRouteResult({
        estimatedTimeMin: Math.ceil(distance * 2) + 5, // 2 min per km + buffer
        distanceKm: distance.toFixed(1),
        trafficStatus: ['Clear', 'Moderate', 'Heavy'][Math.floor(Math.random() * 3)],
        directions: [
          `Head toward ${hospital.Hospital_Name}`,
          `Continue for ${distance.toFixed(1)} km`,
          `Arrive at ${hospital.Hospital_Name}`
        ],
        hospitalName: hospital.Hospital_Name,
        aiRecommendation: getAIRecommendation(hospital),
        destination: {
          lat: destLat,
          lng: destLng,
          name: hospital.Hospital_Name,
          address: hospital.Address
        }
      });
      
    } catch (error) {
      console.error('Error calculating route:', error);
      setError('Failed to calculate route to hospital');
    } finally {
      setLoading(false);
    }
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

  // Handle manual location search
  const handleLocationSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Use city and pincode to search for coordinates
      let query = '';
      if (city) query += city;
      if (pincode) query += `, ${pincode}`;
      
      if (!query.trim()) {
        setError('Please enter a city or pincode');
        return;
      }
      
      // Forward geocoding to get coordinates from address
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const { lat, lon, display_name } = data[0];
        setUserLocation({ lat: parseFloat(lat), lng: parseFloat(lon) });
        setOrigin(display_name.split(',')[0]);
        setError('');
      } else {
        setError('Location not found. Please try a different city or pincode.');
      }
    } catch (err) {
      console.error('Location search error:', err);
      setError('Failed to search location. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-primary mb-2">AI-Optimized Ambulance Routing</h1>
        <p className="text-gray-600 text-lg">Find the nearest hospitals based on your location</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary mb-6">Find Nearby Hospitals</h2>
          <form onSubmit={handleRouteOptimization} className="space-y-4">
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Current Location
                </label>
                {isUsingGPS && userLocation ? (
                  <div className="flex items-center space-x-2">
                    <span className="text-green-600">✓ Using your current location in {city || 'your area'}</span>
                    <button
                      type="button"
                      onClick={() => setIsUsingGPS(false)}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">City</label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="input-field w-full"
                          placeholder="Enter city name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Pincode</label>
                        <input
                          type="text"
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          className="input-field w-full"
                          placeholder="Enter 6-digit pincode"
                          maxLength={6}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsUsingGPS(true);
                        setCity('');
                        setPincode('');
                      }}
                      className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Use my current location
                    </button>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Patient Condition (Optional)
                </label>
                <select
                  value={patientCondition}
                  onChange={handleConditionChange}
                  className="input-field w-full"
                >
                  <option value="">Select condition (for hospital filtering)</option>
                  <option value="cardiac">Cardiac Emergency</option>
                  <option value="trauma">Trauma</option>
                  <option value="stroke">Stroke</option>
                  <option value="respiratory">Respiratory Distress</option>
                  <option value="pediatric">Pediatric Emergency</option>
                </select>
              </div>
              
              <button
                type="submit"
                disabled={loading || (!isUsingGPS && !city && !pincode)}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Searching...' : 'Find Nearest Hospitals'}
              </button>
              
              {error && (
                <div className="text-red-600 text-sm mt-2">{error}</div>
              )}
            </div>
          </form>

          {/* Results Section */}
          <div className="card">
            <h2 className="text-2xl font-bold text-primary mb-6">Nearby Hospitals</h2>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
                <p className="mt-4 text-gray-600">Searching for nearby hospitals...</p>
              </div>
            ) : error ? (
              <div className="text-red-600 p-4 bg-red-50 rounded-lg">
                {error}
              </div>
            ) : recommendations && recommendations.length > 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  {recommendations.map((item, index) => {
                    const hospital = item.hospital || item; // Handle both nested and direct hospital objects
                    return (
                      <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <h3 className="font-bold text-lg text-gray-800">{hospital.Hospital_Name || 'Hospital Name Not Available'}</h3>
                        <p className="text-gray-600 text-sm mt-1">{hospital.Address || 'Address not available'}</p>
                        
                        {/* Specialty and Contact Information */}
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          <div className="flex items-center space-x-1">
                            <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-xs text-purple-700 font-medium">
                              {hospital.Specialty || 'General Hospital'}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            <span className="text-xs text-green-700 font-medium truncate">
                              {hospital.Contact || 'Not Available'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="mt-2 flex justify-between items-center">
                          <span className="text-sm text-gray-500">
                            {hospital.real_distance_km !== null && hospital.real_distance_km !== undefined ? 
                              hospital.real_distance_km.toFixed(1) : 'N/A'} km away
                          </span>
                          <div className="flex space-x-2">
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                              {hospital.general_beds_free || 0} General Beds
                            </span>
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                              {hospital.icu_beds_free || 0} ICU Beds
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleSelectRecommendation(hospital)}
                          className="mt-3 w-full bg-primary text-white py-2 rounded-md text-sm font-medium hover:bg-primary-dark transition-colors"
                        >
                          Select Hospital
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-12">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>No hospitals found in the area. Try adjusting your search.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Map and Selected Hospital */}
        <div className="space-y-6">
          {selectedHospital ? (
            <div className="card">
              <h3 className="text-xl font-bold text-primary mb-4">Selected Hospital</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-800">{selectedHospital.Hospital_Name}</h4>
                  <p className="text-gray-600 text-sm">{selectedHospital.Address}</p>
                  <p className="text-gray-600 text-sm">Pincode: {selectedHospital.Pincode}</p>
                  
                  {/* Specialty and Contact in Selected Hospital */}
                  <div className="mt-3 space-y-2">
                    {selectedHospital.Specialty && (
                      <div className="flex items-center space-x-2">
                        <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm text-purple-700 font-medium">
                          {selectedHospital.Specialty}
                        </span>
                      </div>
                    )}
                    {selectedHospital.Contact && selectedHospital.Contact !== 'Not Available' && (
                      <div className="flex items-center space-x-2">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span className="text-sm text-green-700 font-medium">
                          {selectedHospital.Contact}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">General Beds</p>
                    <p className="text-2xl font-bold text-blue-700">{selectedHospital.general_beds_free}</p>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">ICU Beds</p>
                    <p className="text-2xl font-bold text-green-700">{selectedHospital.icu_beds_free}</p>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <h4 className="font-semibold text-gray-700 mb-2">Specialties</h4>
                  <p className="text-sm text-gray-600">{selectedHospital.Specialties || 'General Medicine'}</p>
                </div>
                <div className="pt-4 border-t">
                  <h4 className="font-semibold text-gray-700 mb-2">Contact</h4>
                  <p className="text-sm text-gray-600">{selectedHospital.Contact || 'Contact information not available'}</p>
                </div>
                <button className="w-full bg-emergency text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors">
                  Book Ambulance Now
                </button>
              </div>
            </div>
          ) : (
            <div className="card flex items-center justify-center h-64">
              <div className="text-center text-gray-500">
                <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p>Select a hospital to see details</p>
              </div>
            </div>
          )}

          <div className="card">
            <h3 className="text-xl font-bold text-primary mb-4">Route Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
                <div className="bg-gray-50 p-3 rounded border border-gray-200">
                  {isUsingGPS && userLocation ? (
                    <p className="text-gray-800">Current Location {city ? `(${city})` : ''}</p>
                  ) : city || pincode ? (
                    <p className="text-gray-800">{city} {pincode ? `- ${pincode}` : ''}</p>
                  ) : (
                    <p className="text-gray-400">Enter location details</p>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
                <div className="bg-gray-50 p-3 rounded border border-gray-200">
                  {selectedHospital ? (
                    <p className="text-gray-800">{selectedHospital.Hospital_Name}</p>
                  ) : (
                    <p className="text-gray-400">Select a hospital</p>
                  )}
                </div>
              </div>

              {selectedHospital && (
                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Distance</span>
                    <span className="font-semibold">{(selectedHospital.real_distance_km || 0).toFixed(1)} km</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Estimated Time</span>
                    <span className="font-semibold">
                      {Math.ceil(selectedHospital.real_distance_km * 2)}-{Math.ceil(selectedHospital.real_distance_km * 4)} min
                    </span>
                  </div>
                </div>
              )}

              <button 
                className={`w-full py-2 rounded-lg font-medium mt-4 ${
                  selectedHospital 
                    ? 'bg-primary text-white hover:bg-primary-dark' 
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
                disabled={!selectedHospital}
                onClick={() => {
                  if (selectedHospital) {
                    // Handle get directions
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedHospital.lat},${selectedHospital.lng}`;
                    window.open(url, '_blank');
                  }
                }}
              >
                Get Directions
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section - Additional Information */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-primary mb-3">Emergency Contacts</h3>
          <ul className="space-y-2">
            <li className="flex justify-between">
              <span className="text-gray-600">Ambulance</span>
              <a href="tel:108" className="text-blue-600 hover:underline">108</a>
            </li>
            <li className="flex justify-between">
              <span className="text-gray-600">Police</span>
              <a href="tel:100" className="text-blue-600 hover:underline">100</a>
            </li>
            <li className="flex justify-between">
              <span className="text-gray-600">Disaster Management</span>
              <a href="tel:1078" className="text-blue-600 hover:underline">1078</a>
            </li>
          </ul>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-primary mb-3">Tips</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start">
              <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Check bed availability before proceeding</span>
            </li>
            <li className="flex items-start">
              <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Call the hospital in advance if possible</span>
            </li>
            <li className="flex items-start">
              <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Carry necessary medical documents</span>
            </li>
          </ul>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-primary mb-3">Need Help?</h3>
          <p className="text-sm text-gray-600 mb-4">If you're having trouble finding a hospital or need immediate assistance, please call our 24/7 helpline.</p>
          <a href="tel:18001234567" className="inline-flex items-center text-blue-600 hover:underline">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            1800-123-4567
          </a>
        </div>
      </div>

      {/* Results Section */}
      <div className="mt-8 card">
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
    // </div>
  );
}

export default AmbulanceRouting;

