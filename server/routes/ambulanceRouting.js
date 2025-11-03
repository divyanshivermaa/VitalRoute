import express from 'express'
import { optimizeRoute } from '../controllers/ambulanceRoutingController.js'

const router = express.Router()

router.post('/optimize', optimizeRoute)

export default router

