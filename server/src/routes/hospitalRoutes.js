import express from 'express';
import { getHospitalRecommendations } from '../controllers/hospitalController.js';

const router = express.Router();

// Route for getting hospital recommendations
router.get('/recommendations', getHospitalRecommendations);

export default router;
