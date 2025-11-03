import { MOCK_HOSPITALS, MOCK_AMBULANCES } from '../mockData.js'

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
    const { patientLatitude, patientLongitude, requiredSpecialty } = req.body

    // Validation
    if (patientLatitude === undefined || patientLongitude === undefined) {
      return res.status(400).json({
        message: 'patientLatitude and patientLongitude are required'
      })
    }

    if (typeof patientLatitude !== 'number' || typeof patientLongitude !== 'number') {
      return res.status(400).json({
        message: 'patientLatitude and patientLongitude must be numbers'
      })
    }

    // Filter available ambulances
    const availableAmbulances = MOCK_AMBULANCES.filter(amb => amb.status === 'available')

    if (availableAmbulances.length === 0) {
      return res.status(503).json({
        message: 'No available ambulances at this time'
      })
    }

    // Score each hospital
    const scoredHospitals = MOCK_HOSPITALS.map(hospital => {
      // Calculate distance from patient to hospital
      const distance = calculateDistance(
        patientLatitude,
        patientLongitude,
        hospital.latitude,
        hospital.longitude
      )

      // Calculate Suitability Points: +50 if beds > 0 and specialty matches
      let suitabilityPoints = 0
      if (hospital.icuBedsAvailable > 0) {
        if (requiredSpecialty) {
          // Check if hospital has the required specialty
          const hasSpecialty = hospital.specialties.some(
            spec => spec.toLowerCase().includes(requiredSpecialty.toLowerCase()) ||
                   requiredSpecialty.toLowerCase().includes(spec.toLowerCase())
          )
          if (hasSpecialty) {
            suitabilityPoints = 50
          }
        } else {
          // If no specialty specified, any hospital with beds gets points
          suitabilityPoints = 50
        }
      }

      // Calculate Distance Penalty (based on proximity)
      // Closer hospitals get lower penalties
      // Using distance * 5 as penalty multiplier (can be adjusted)
      const distancePenalty = distance * 5

      // Calculate final score: Score = Suitability_Points - Distance_Penalty
      const score = suitabilityPoints - distancePenalty

      return {
        ...hospital,
        distance,
        suitabilityPoints,
        distancePenalty,
        score
      }
    })

    // Sort by score (highest first)
    scoredHospitals.sort((a, b) => b.score - a.score)

    // Select the best hospital
    const chosenHospital = scoredHospitals[0]

    // Find the nearest available ambulance to the patient
    const ambulanceDistances = availableAmbulances.map(amb => ({
      ...amb,
      distance: calculateDistance(
        patientLatitude,
        patientLongitude,
        amb.latitude,
        amb.longitude
      )
    }))

    ambulanceDistances.sort((a, b) => a.distance - b.distance)
    const chosenAmbulance = ambulanceDistances[0]

    // Calculate estimated time in minutes
    // Assumption: Average speed of 60 km/h in urban areas
    // Time = (Distance from patient to ambulance + Distance from patient to hospital) / Speed * 60
    const distanceToAmbulance = chosenAmbulance.distance
    const distanceToHospital = chosenHospital.distance
    const totalDistance = distanceToAmbulance + distanceToHospital
    const averageSpeed = 60 // km/h
    const estimatedTimeHours = totalDistance / averageSpeed
    const estimatedTimeMinutes = Math.round(estimatedTimeHours * 60)

    // Return result
    res.json({
      success: true,
      hospitalName: chosenHospital.name,
      ambulanceId: chosenAmbulance.id,
      estimatedTimeMinutes,
      details: {
        hospital: {
          name: chosenHospital.name,
          id: chosenHospital.id,
          distance: chosenHospital.distance.toFixed(2),
          score: chosenHospital.score.toFixed(2),
          specialties: chosenHospital.specialties,
          icuBedsAvailable: chosenHospital.icuBedsAvailable
        },
        ambulance: {
          id: chosenAmbulance.id,
          distance: distanceToAmbulance.toFixed(2)
        },
        totalDistance: totalDistance.toFixed(2)
      }
    })
  } catch (error) {
    console.error('Route optimization error:', error)
    res.status(500).json({
      message: 'Failed to optimize route',
      error: error.message
    })
  }
}

