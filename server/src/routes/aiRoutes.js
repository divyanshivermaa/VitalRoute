import express from 'express'
import { optimizeRoute } from '../controllers/ambulanceController.js'
import { matchSpecialty } from '../controllers/aiController.js'

const router = express.Router()

// POST /api/route/optimize
router.post('/route/optimize', optimizeRoute)

// POST /api/match_specialty
router.post('/match_specialty', matchSpecialty)

export default router

