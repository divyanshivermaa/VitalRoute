import express from 'express'
import { optimizeRoute, getRecentRoutes } from '../controllers/ambulanceRoutingController.js'

const router = express.Router()

router.post('/optimize', optimizeRoute)
router.get('/recent', getRecentRoutes)

export default router

