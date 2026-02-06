import express from 'express';
import {
  analyzeSymptomsEnhanced,
  searchHospitalsSemantic,
  getPersonalizedRecommendations,
  getAdvancedSearchResults,
  checkRealTimeAvailability
} from '../controllers/enhancedAIController.js';

const router = express.Router();

// Enhanced symptom analysis with semantic search
router.post('/analyze-symptoms', analyzeSymptomsEnhanced);

// Semantic hospital search
router.post('/search-hospitals', searchHospitalsSemantic);

// Personalized hospital recommendations
router.post('/recommendations', getPersonalizedRecommendations);

// Advanced search with filtering
router.post('/advanced-search', getAdvancedSearchResults);

// Real-time availability check
router.post('/check-availability', checkRealTimeAvailability);

export default router;
