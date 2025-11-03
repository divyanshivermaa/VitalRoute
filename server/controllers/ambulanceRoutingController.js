import { optimizeAmbulanceRoute } from '../services/routingService.js'
import RouteModel from '../models/Route.js'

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

    // Persist to MongoDB (best-effort, non-fatal on failure in dev)
    try {
      await RouteModel.create({
        origin,
        destination,
        priority,
        patientCondition,
        estimatedTime: result.estimatedTime,
        distance: Number(result.distance),
        trafficStatus: result.trafficStatus,
        routeSteps: result.routeSteps,
        alternativeRoutes: result.alternativeRoutes,
        recommendations: result.recommendations,
        timestamp: new Date(result.timestamp)
      })
    } catch (persistErr) {
      console.warn('Route persistence warning:', persistErr.message)
    }

    res.json(result)
  } catch (error) {
    console.error('Route optimization error:', error)
    res.status(500).json({
      message: 'Failed to optimize route',
      error: error.message
    })
  }
}

// Get recent optimized routes
export const getRecentRoutes = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '10', 10), 50)
    const routes = await RouteModel.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean()
    res.json({ success: true, items: routes })
  } catch (error) {
    console.error('Fetch recent routes error:', error)
    res.status(500).json({ message: 'Failed to fetch recent routes', error: error.message })
  }
}

