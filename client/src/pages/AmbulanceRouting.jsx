import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import RecommendationCard from '../components/RecommendationCard'

const AmbulanceRouting = () => {
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [priorityLevel, setPriorityLevel] = useState('Medium - Urgent')
  const [patientCondition, setPatientCondition] = useState('')
  const [loading, setLoading] = useState(false)
  const [routeResult, setRouteResult] = useState(null)
  const [userLocation, setUserLocation] = useState(null);
  const [searchLocation, setSearchLocation] = useState(null);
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
  const [showCount, setShowCount] = useState(5);

  // Booking/Tracking state
  const [bookingStep, setBookingStep] = useState('idle') // idle | confirm | tracking
  const [ambulanceType, setAmbulanceType] = useState('BLS') // BLS, ALS
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [calculatedFare, setCalculatedFare] = useState(null)
  const [vehiclePos, setVehiclePos] = useState(null)
  const [vehicleETA, setVehicleETA] = useState(null)
  const [driverInfo, setDriverInfo] = useState(null)
  const navigate = useNavigate()
  const { user } = useAuth()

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
        setUserLocation({ lat: latitude, lon: longitude });
        setGeoDenied(false);

        // Get city name and pincode
        const { city: locationCity, pincode: locationPincode } = await reverseGeocode(latitude, longitude);
        if (!cancelled) {
          setCity(locationCity);
          setPincode(locationPincode);
          setOrigin(locationCity || 'Current Location');
          
          // Trigger hospital search after getting location
          setTimeout(() => {
            handleRouteOptimization({ preventDefault: () => {} });
          }, 500);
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
      const lon = location.lon + (Math.random() * 0.05 - 0.025);

      return {
        Hospital_ID: `H${100 + index}`,
        Hospital_Name: name,
        Address: `${100 + index * 50} ${cityName || 'Main'} St, ${cityName || 'City'}`,
        Pincode: pin || `10000${index}`,
        lat: lat,
        lon: lon,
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
      // Try without pincode first to get more results
      let url = `http://localhost:8000/api/data/hospitals?lat=${lat}&lon=${lon}&radius=100`;
      
      // Only add pincode if it's provided and not empty
      if (pincode && pincode.trim()) {
        url += `&pincode=${pincode}`;
      }
      
      console.log('Fetching hospitals from:', url);
      
      // Add cache-busting parameter
      url += `&_t=${Date.now()}`;
      const response = await fetch(url);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to fetch hospital data');
      }
      
      const data = await response.json();
      console.log('Received hospital data:', data);
      console.log('Data type:', typeof data);
      console.log('Is array?:', Array.isArray(data));
      console.log('Number of hospitals received:', data.length);
      if (Array.isArray(data) && data.length > 0) {
        console.log('First hospital:', data[0]);
        console.log('First hospital keys:', Object.keys(data[0]));
      }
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
      let searchLocationData = {};
      let foundCity = city;
      let foundPincode = pincode;

      if (isUsingGPS && userLocation) {
        // Use current location if GPS is enabled
        searchLocationData = {
          lat: userLocation.lat,
          lon: userLocation.lon,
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
        searchLocationData = {
          lat: parseFloat(location.lat),
          lon: parseFloat(location.lon),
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
        lat: searchLocationData.lat,
        lon: searchLocationData.lon,
        pincode: searchPincode,
        city: foundCity,
        isUsingGPS
      });
      
      // Set the search location state for use in the debounced effect
      setSearchLocation(searchLocationData);
      
      const hospitals = await fetchHospitals(searchLocationData.lat, searchLocationData.lon, null); // Temporarily remove pincode filter

      if (!hospitals || hospitals.length === 0) {
        if (foundPincode) {
          throw new Error(`No hospitals found for pincode ${foundPincode}. Please try a different pincode or search by city name.`);
        } else {
          throw new Error('No hospitals found near the specified location. Please try a different location.');
        }
      }

      // Check if we're showing nearby hospitals (no exact pincode match)
      const hasNearbyFallback = hospitals.some(h => h.nearby_fallback);

      // Show info message if showing nearby hospitals
      if (hasNearbyFallback && foundPincode) {
        setInfo(`No hospitals found exactly at pincode ${foundPincode}. Showing nearby hospitals within 30km.`);
      }

      // Process hospitals - use distance from backend directly
      const processedHospitals = hospitals.map((hospital, index) => {
        console.log(`Hospital ${index}:`, hospital.Hospital_Name, 'distance:', hospital.real_distance_km);
        
        // Use the backend's calculated distance
        const distance = hospital.real_distance_km != null && !isNaN(hospital.real_distance_km) 
          ? hospital.real_distance_km 
          : null;

        const availability = predictAvailability(hospital.Hospital_ID || hospital.Sr_No);

        return {
          ...hospital,
          distance_km: distance,
          real_distance_km: distance != null ? parseFloat(Number(distance).toFixed(2)) : null,
          ...availability,
          // Ensure required fields are present; DO NOT fabricate coords
          Hospital_Name: hospital.Hospital_Name || 'Unknown Hospital',
          Address: hospital.Address || 'Address not available',
          Contact: hospital.Contact || 'Contact not available',
          Specialties: hospital.Specialties || 'General',
          lat: hospital.lat ?? null,
          lon: hospital.lon ?? null,
        };
      });

      // Sort by distance in ascending order; items without distance go last
      const nearbyHospitals = processedHospitals
        .sort((a, b) => {
          const da = a.real_distance_km;
          const db = b.real_distance_km;
          console.log(`Sorting: ${a.Hospital_Name} (${da}) vs ${b.Hospital_Name} (${db})`);
          if (da == null && db == null) return 0;
          if (da == null) return 1;
          if (db == null) return -1;
          return da - db;
        })
        .slice(0, 5);

      console.log('Sorted hospitals (first 5):', nearbyHospitals.map(h => ({name: h.Hospital_Name, distance: h.real_distance_km})));

      // Update state with the found city and pincode
      if (foundCity) setCity(foundCity);
      if (foundPincode) setPincode(foundPincode);

      setRecommendations(nearbyHospitals);
      
      // Debug: Log how many hospitals are being set
      console.log(`Setting ${nearbyHospitals.length} hospital recommendations`);

      // Set the origin display name
      setOrigin(foundCity || 'Selected Location');

      // Set route result for the UI
      if (nearbyHospitals.length > 0) {
        setRouteResult({
          estimatedTimeMin: nearbyHospitals[0].real_distance_km != null
            ? Math.ceil(nearbyHospitals[0].real_distance_km * 2) + 5
            : 0,
          distanceKm: nearbyHospitals[0].real_distance_km != null
            ? nearbyHospitals[0].real_distance_km.toFixed(1)
            : '0',
          trafficStatus: ['Clear', 'Moderate', 'Heavy'][Math.floor(Math.random() * 3)],
          directions: [
            `Head ${Math.random() > 0.5 ? 'north' : 'south'} on Main St`,
            'Turn right onto Oak Avenue',
            'Continue straight for 2 km',
            `Destination will be on the ${Math.random() > 0.5 ? 'left' : 'right'}`
          ],
          hospitalName: nearbyHospitals[0].Hospital_Name,
          // Add AI recommendation based on hospital data
          aiRecommendation: getAIRecommendation(nearbyHospitals[0])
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

    // Get actual coordinates from userLocation or searchLocation
    let coords = null;
    if (isUsingGPS && userLocation) {
      coords = { lat: userLocation.lat, lon: userLocation.lon };
    } else if (searchLocation && searchLocation.lat && searchLocation.lon) {
      coords = { lat: searchLocation.lat, lon: searchLocation.lon };
    }

    if (!coords) {
      setRecommendations([])
      return
    }

    const controller = new AbortController()
    const t = setTimeout(async () => {
      try {
        // Use the correct API endpoint (Python service on port 8000)
        const apiUrl = `http://localhost:8000/api/data/hospitals?lat=${coords.lat}&lon=${coords.lon}&radius=100&_t=${Date.now()}`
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
          throw new Error(errorData.detail || 'Failed to fetch recommendations')
        }

        const data = await res.json()
        setRecommendations(data || [])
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

  // Debug: Track selectedHospital changes
  useEffect(() => {
    if (selectedHospital) {
      console.log('selectedHospital state updated:', {
        name: selectedHospital.Hospital_Name,
        lat: selectedHospital.lat,
        lon: selectedHospital.lon,
        latType: typeof selectedHospital.lat,
        lonType: typeof selectedHospital.lon,
        fullObject: selectedHospital
      });
    }
  }, [selectedHospital]);

  const handleSelectRecommendation = async (hospital) => {
    console.log('Hospital selected from API:', {
      name: hospital.Hospital_Name,
      lat: hospital.lat,
      lon: hospital.lon,
      latType: typeof hospital.lat,
      lonType: typeof hospital.lon
    });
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
        originLng = userLocation.lon;
      } else {
        // Use the last searched location or fallback to hospital location
        originLat = 28.6139; // Default to Delhi if no location
        originLng = 77.2090;
      }
      
      // Get hospital coordinates
      let destLat = hospital.lat;
      let destLng = hospital.lon;
      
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
          lon: destLng,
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
    if (!selectedHospital) return
    handleImmediateBooking()
  }

  const handleImmediateBooking = async () => {
    try {
      const coords = isUsingGPS && userLocation ? userLocation : null
      const payload = {
        hospitalId: selectedHospital?.Sr_No || selectedHospital?.Hospital_ID || null,
        hospitalName: selectedHospital?.Hospital_Name || '',
        lat: coords?.lat ?? null,
        lon: coords?.lon ?? null,
        patientCondition: patientCondition || null,
      }
      const res = await fetch('/api/ambulance/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Booking failed')
      }
      const data = await res.json()
      navigate('/booking/confirmation', { state: { booking: data, user } })
    } catch (e) {
      console.error('Booking error:', e)
      setError(e.message || 'Failed to book ambulance. Please try again.')
    }
  }

  const confirmBooking = () => {
    // In a real app, call proprietary fleet API to assign ambulance
    setBookingStep('tracking')
  }

  // New: Final booking flow – navigate to review page with all data
  const bookAmbulanceNow = async () => {
    try {
      if (!selectedHospital) throw new Error('Please select a hospital')
      
      // Get origin coordinates (current location or searched location)
      let originLat, originLng;
      if (isUsingGPS && userLocation) {
        originLat = userLocation.lat;
        originLng = userLocation.lon;
      } else {
        // Use the last searched location or default
        originLat = 28.6139; // Default to Delhi if no location
        originLng = 77.2090;
      }
      
      // Prepare review data with all required information
      const reviewData = {
        hospitalId: selectedHospital.Sr_No || selectedHospital.Hospital_ID || selectedHospital.id,
        hospitalName: selectedHospital.Hospital_Name,
        hospitalAddress: selectedHospital.Address,
        userLat: originLat,
        userLng: originLng,
        patientCondition: patientCondition || 'Emergency',
        distanceKm: selectedHospital.real_distance_km || null,
        etaMin: selectedHospital.real_distance_km ? Math.ceil(selectedHospital.real_distance_km * 2) + 5 : null,
        price: calculatedFare || null,
        priorityLevel: priorityLevel,
        ambulanceType: ambulanceType
      };
      
      // Store data for review page
      sessionStorage.setItem('bookingReviewData', JSON.stringify(reviewData));
      
      // Navigate to review page
      window.location.href = '/booking/review';
      
    } catch (e) {
      console.error('Error preparing booking review:', e);
      setError(e.message || 'Failed to prepare booking. Please try again.');
    }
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
        setUserLocation({ lat: parseFloat(lat), lon: parseFloat(lon) });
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
        {/* Left Column: Search & List (always visible, independently scrollable) */}
        <div className="card h-[calc(100vh-220px)] overflow-y-auto">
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

          {/* Results Section - Nearby Hospitals */}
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
                {/* Debug: Show count */}
                <div className="text-sm text-gray-600 mb-2">
                  Showing {Math.min(showCount, recommendations.length)} of {recommendations.length} hospitals
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {console.log('Rendering recommendations:', recommendations.length)}
                  {recommendations.slice(0, showCount).map((hospital, index) => {
                    console.log('Hospital object:', hospital);
                    console.log('Hospital keys:', Object.keys(hospital || {}));
                    return (
                    <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <h3 className="font-bold text-lg text-gray-800">{hospital.Hospital_Name}</h3>
                      <p className="text-gray-600 text-sm mt-1">{hospital.Address}</p>
                      
                      {/* Contact Information */}
                      {hospital.Contact && hospital.Contact !== 'Not Available' && (
                        <div className="flex items-center space-x-2 mt-2">
                          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          <span className="text-sm text-green-700 font-medium">
                            {hospital.Contact}
                          </span>
                        </div>
                      )}
                      
                      {/* Specialty Information */}
                      {hospital.Specialty && (
                        <div className="flex items-center space-x-2 mt-2">
                          <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="text-sm text-purple-700 font-medium">
                            {hospital.Specialty}
                          </span>
                        </div>
                      )}
                      
                      {/* Location Details */}
                      {(hospital.State || hospital.District) && (
                        <div className="flex items-center space-x-2 mt-1">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="text-sm text-blue-700">
                            {hospital.District && hospital.State ? `${hospital.District}, ${hospital.State}` : 
                             hospital.District || hospital.State || 'Location not available'}
                          </span>
                        </div>
                      )}
                      
                      <div className="mt-2 flex justify-between items-center">
                        <span className="text-sm text-gray-500">
                          {hospital.real_distance_km != null
                            ? `${hospital.real_distance_km.toFixed(1)} km away`
                            : 'Distance not available'}
                        </span>
                        <div className="flex space-x-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            {hospital.general_beds_free} General Beds
                          </span>
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            {hospital.icu_beds_free} ICU Beds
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
                
                {/* Show More Button */}
                {recommendations.length > showCount && (
                  <div className="text-center mt-4">
                    {console.log('Show More button should appear:', recommendations.length, '>', showCount)}
                    <button
                      onClick={() => {
                        console.log('Show More clicked, increasing from', showCount, 'to', showCount + 5);
                        setShowCount(showCount + 5);
                      }}
                      className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors font-medium"
                    >
                      Show More
                    </button>
                  </div>
                )}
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

        {/* Right Column - Details & Route (independently scrollable) */}
        <div className="space-y-6 h-[calc(100vh-220px)] overflow-y-auto">
          {selectedHospital ? (
            <div className="card" id="selected-hospital-panel">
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
                <button className="w-full bg-emergency text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors" onClick={bookAmbulanceNow}>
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
                    <span className="font-semibold">
                      {selectedHospital.real_distance_km != null
                        ? `${selectedHospital.real_distance_km.toFixed(1)} km`
                        : 'Distance not available'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Estimated Time</span>
                    <span className="font-semibold">
                      {selectedHospital.real_distance_km != null
                        ? `${Math.ceil(selectedHospital.real_distance_km * 2)}-${Math.ceil(selectedHospital.real_distance_km * 4)} min`
                        : 'Not available'}
                    </span>
                  </div>
                </div>
              )}

              <button
                className={`w-full py-2 rounded-lg font-medium mt-4 ${selectedHospital
                    ? 'bg-primary text-white hover:bg-primary-dark'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  }`}
                disabled={!selectedHospital}
                onClick={() => {
                  if (selectedHospital) {
                    // Handle get directions
                    console.log('Selected hospital coordinates:', {
                      lat: selectedHospital.lat,
                      lon: selectedHospital.lon,
                      latType: typeof selectedHospital.lat,
                      lonType: typeof selectedHospital.lon
                    });
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedHospital.lat},${selectedHospital.lon}`;
                    console.log('Google Maps URL:', url);
                    window.open(url, '_blank');
                  }
                }}
              >
                Get Directions
              </button>
              <button
                className={`w-full py-2 rounded-lg font-medium mt-3 ${selectedHospital
                    ? 'bg-primary text-white hover:bg-primary-dark'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  }`}
                disabled={!selectedHospital}
                onClick={() => selectedHospital && bookAmbulanceNow()}
              >
                Book Ambulance Now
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
              <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Check bed availability before proceeding</span>
            </li>
            <li className="flex items-start">
              <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Call the hospital in advance if possible</span>
            </li>
            <li className="flex items-start">
              <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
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
    </div>
  );
};

export default AmbulanceRouting;
