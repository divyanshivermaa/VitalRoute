import express from 'express';
import { 
  getHospitalProfile,
  updateHospitalProfile,
  getHospitalDoctors,
  addDoctor,
  deleteDoctor,
  updateBedCount,
  getHospitalRecommendations,
  getHospitalStats
} from '../controllers/hospitalController.js';
import { auth, hospital } from '../middleware/authMiddleware.js';

const router = express.Router();

// Hospital profile routes (private)
router.get('/profile', auth, hospital, getHospitalProfile);
router.put('/profile', auth, hospital, updateHospitalProfile);
router.get('/stats', auth, hospital, getHospitalStats);

// Doctor management routes (private)
router.get('/doctors', auth, hospital, getHospitalDoctors);
router.post('/doctors', auth, hospital, addDoctor);
router.delete('/doctors/:id', auth, hospital, deleteDoctor);

// Bed management routes (private)
router.put('/beds', auth, hospital, updateBedCount);

// Public route for hospital recommendations
router.get('/recommendations', getHospitalRecommendations);

export default router;
