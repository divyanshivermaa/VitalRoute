import { MOCK_HOSPITALS, MOCK_AMBULANCES } from '../mockData.js'

// Placeholder external API keys
const MAPBOX_API_KEY = 'PLACEHOLDER_MAPBOX_KEY'

// Geocoding simulation for hackathon
const getCoordinates = async (locationName) => {
  const key = (locationName || '').toLowerCase().trim()
  if (key.includes('ghaziabad')) return { lat: 28.66, lon: 77.44 }
  if (key.includes('delhi')) return { lat: 28.61, lon: 77.20 }
  if (key.includes('noida')) return { lat: 28.57, lon: 77.32 }
  if (key.includes('gurugram') || key.includes('gurgaon')) return { lat: 28.46, lon: 77.03 }
  // Default: somewhere central Delhi NCR
  return { lat: 28.61, lon: 77.21 }
}

// Real-time routing simulation (variable traffic)
const getTravelTime = async (origin, destination, trafficConditions) => {
  const timeMin = Math.floor(Math.random() * 20) + 10 // 10-29
  const distanceKm = Math.round((Math.random() * 15 + 5) * 10) / 10 // 5.0 - 20.0
  const directions = [
    'Head north on Main St',
    'Turn right onto NH48',
    'Continue straight for 5 km',
    'Take the exit toward Hospital District',
    'Arrive at destination'
  ]
  const trafficLevels = ['Clear', 'Moderate', 'Heavy']
  const trafficStatus = trafficLevels[Math.floor(Math.random() * trafficLevels.length)]
  return { timeMin, distanceKm, directions, trafficStatus }
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371 // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

/**
 * Optimize ambulance route using scoring algorithm
 * POST /api/route/optimize
 * 
 * Request body should contain:
 * - patientLatitude: number
 * - patientLongitude: number
 * - requiredSpecialty: string (optional)
 */
export const optimizeRoute = async (req, res) => {
  try {
    const { origin, priorityLevel, patientCondition } = req.body || {}

    if (!origin || typeof origin !== 'string') {
      return res.status(400).json({ message: 'origin is required' })
    }

    // Patient coordinates from origin text
    const patientCoords = await getCoordinates(origin)

    // Use all mock hospitals; available ambulances only
    const availableAmbulances = MOCK_AMBULANCES.filter(a => a.status === 'available')
    if (availableAmbulances.length === 0) {
      return res.status(503).json({ message: 'No available ambulances at this time' })
    }

    // Determine condition flags
    const conditionText = (patientCondition || '').toLowerCase()
    const isCardiac = conditionText.includes('cardiac') || conditionText.includes('heart') || conditionText.includes('chest')
    const isUrgent = (priorityLevel || '').toLowerCase().includes('urgent') || (priorityLevel || '').toLowerCase().includes('critical')

    let best = null
    for (const hospital of MOCK_HOSPITALS) {
      // Simulate travel time from patient to hospital
      const travel = await getTravelTime(patientCoords, { lat: hospital.latitude, lon: hospital.longitude }, {})

      // Suitability bonus
      let suitability = 0
      if (hospital.icuBedsAvailable > 0) suitability += 20
      if (hospital.isTraumaCenter && isUrgent) suitability += 20
      if (isCardiac && hospital.specialties.some(s => s.toLowerCase().includes('cardio'))) suitability += 25
      if (isUrgent) suitability += 10

      // Final score: higher is better; we subtract travel time as a penalty
      const score = suitability - travel.timeMin

      if (!best || score > best.score) {
        best = { hospital, travel, score }
      }
    }

    // Build response per required structure
    const response = {
      estimatedTimeMin: best?.travel.timeMin ?? 18,
      distanceKm: best?.travel.distanceKm ?? 12.5,
      trafficStatus: best?.travel.trafficStatus ?? 'Moderate',
      directions: best?.travel.directions ?? [],
      hospitalName: best?.hospital.name ?? 'AI-Selected Optimal Hospital',
      aiRecommendation: isUrgent
        ? 'Recommended route optimized for urgent case.'
        : 'Recommended route optimized for medium priority case.'
    }

    return res.json(response)
  } catch (error) {
    console.error('Route optimization error:', error)
    res.status(500).json({ message: 'Failed to optimize route', error: error.message })
  }
}

