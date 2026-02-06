import express from 'express';
import { protect, hospital } from '../middleware/authMiddleware.js';
import { 
  getHospitalProfile,
  getDoctors, 
  addDoctor, 
  deleteDoctor,
  updateBedCount
} from '../controllers/hospitalController.js';

const router = express.Router();

// Hospital profile route
router.route('/profile')
  .get(protect, hospital, getHospitalProfile);

// Doctor management routes
router.route('/doctors')
  .get(protect, hospital, getDoctors)
  .post(protect, hospital, addDoctor);

router.route('/doctors/:id')
  .delete(protect, hospital, deleteDoctor);

// Bed management route
router.route('/beds')
  .put(protect, hospital, updateBedCount);

export default router;
