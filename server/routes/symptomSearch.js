import express from 'express'
import { searchSymptoms } from '../controllers/symptomSearchController.js'

const router = express.Router()

router.post('/', searchSymptoms)

export default router

