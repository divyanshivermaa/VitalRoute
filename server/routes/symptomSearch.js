import express from 'express'
import { searchSymptoms, getRecentSymptomSearches } from '../controllers/symptomSearchController.js'

const router = express.Router()

router.post('/', searchSymptoms)
router.get('/recent', getRecentSymptomSearches)

export default router

