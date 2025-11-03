import express from 'express'
import { optimizeRoute } from '../controllers/ambulanceController.js'
import { matchSpecialty, getNearbyRecommendations } from '../controllers/aiController.js'

const router = express.Router()

// POST /api/route/optimize
router.post('/route/optimize', optimizeRoute)

// POST /api/match_specialty
router.post('/match_specialty', matchSpecialty)

// POST /api/recommendations/nearby
router.post('/recommendations/nearby', getNearbyRecommendations)

// Alias to match frontend instruction
router.post('/get_recommendations', getNearbyRecommendations)

export default router

