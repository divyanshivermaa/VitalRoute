import { optimizeAmbulanceRoute } from '../services/routingService.js'

/**
 * Optimize ambulance route based on origin, destination, priority, and patient condition
 * POST /api/ambulance-routing/optimize
 */
export const optimizeRoute = async (req, res) => {
  try {
    const { origin, destination, priority = 'medium', patientCondition = '' } = req.body

    // Validation
    if (!origin || !destination) {
      return res.status(400).json({
        message: 'Origin and destination are required'
      })
    }

    // Call routing service (placeholder implementation)
    const result = await optimizeAmbulanceRoute({
      origin,
      destination,
      priority,
      patientCondition
    })

    res.json(result)
  } catch (error) {
    console.error('Route optimization error:', error)
    res.status(500).json({
      message: 'Failed to optimize route',
      error: error.message
    })
  }
}

