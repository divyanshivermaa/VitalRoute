/**
 * Medical/Clinical utility functions
 * Consolidated symptom analysis and specialty matching logic
 */

import { SYMPTOM_SPECIALTY_MAPPING, SPECIALTIES } from '../constants/appConstants.js';

/**
 * Match medical specialty based on symptom keywords
 * Uses keyword matching for reliable specialty identification
 */
export const matchSpecialtyBySymptom = (symptomText) => {
  if (!symptomText || typeof symptomText !== 'string') {
    return SPECIALTIES.EMERGENCY;
  }

  const symptomLower = symptomText.toLowerCase().trim();
  let matchedSpecialty = null;
  let maxMatches = 0;

  for (const [specialty, keywords] of Object.entries(SYMPTOM_SPECIALTY_MAPPING)) {
    let matchCount = 0;
    for (const keyword of keywords) {
      if (symptomLower.includes(keyword)) {
        matchCount++;
      }
    }
    if (matchCount > maxMatches) {
      maxMatches = matchCount;
      matchedSpecialty = specialty.charAt(0).toUpperCase() + specialty.slice(1);
    }
  }

  // Default to Emergency if no specific match
  return matchedSpecialty || SPECIALTIES.EMERGENCY;
};

/**
 * Get confidence level for specialty match
 */
export const getMatchConfidence = (symptomText) => {
  if (!symptomText || typeof symptomText !== 'string') {
    return 'low';
  }

  const symptomLower = symptomText.toLowerCase().trim();
  let matchCount = 0;

  for (const keywords of Object.values(SYMPTOM_SPECIALTY_MAPPING)) {
    for (const keyword of keywords) {
      if (symptomLower.includes(keyword)) {
        matchCount++;
      }
    }
  }

  if (matchCount > 3) return 'high';
  if (matchCount > 1) return 'medium';
  return 'low';
};

/**
 * Identify primary symptom from text
 */
export const identifyPrimarySymptom = (symptomText) => {
  if (!symptomText || typeof symptomText !== 'string') {
    return 'General Symptoms';
  }

  const lower = symptomText.toLowerCase();
  
  const symptomMapping = {
    'Chest Pain': ['chest', 'pain', 'pressure'],
    'Breathing Difficulty': ['breath', 'breathe', 'breathing', 'asthma'],
    'Headache': ['head', 'headache', 'migraine'],
    'Fever': ['fever', 'temperature', 'hot', 'warm'],
    'Injury': ['injury', 'trauma', 'accident', 'hurt'],
    'Bleeding': ['bleed', 'blood', 'hemorrhage'],
    'Dizziness': ['dizzy', 'dizziness', 'vertigo'],
    'Weakness': ['weak', 'weakness', 'fatigue'],
    'Pain': ['pain', 'ache', 'hurt', 'sore']
  };

  for (const [symptom, keywords] of Object.entries(symptomMapping)) {
    if (keywords.some(keyword => lower.includes(keyword))) {
      return symptom;
    }
  }

  return 'General Symptoms';
};

/**
 * Get urgency level based on symptoms
 */
export const getUrgencyLevel = (symptomText) => {
  if (!symptomText || typeof symptomText !== 'string') {
    return 'medium';
  }

  const lower = symptomText.toLowerCase();
  
  const criticalKeywords = [
    'chest pain', 'difficulty breathing', 'unconscious', 'severe bleeding',
    'heart attack', 'stroke', 'severe', 'critical', 'emergency'
  ];

  const urgentKeywords = [
    'pain', 'fever', 'injury', 'fracture', 'dislocation', 'urgently'
  ];

  if (criticalKeywords.some(keyword => lower.includes(keyword))) {
    return 'critical';
  }

  if (urgentKeywords.some(keyword => lower.includes(keyword))) {
    return 'urgent';
  }

  return 'medium';
};

/**
 * Comprehensive symptom analysis
 */
export const analyzeSymptomText = (symptomText) => {
  const primarySymptom = identifyPrimarySymptom(symptomText);
  const specialty = matchSpecialtyBySymptom(symptomText);
  const confidence = getMatchConfidence(symptomText);
  const urgency = getUrgencyLevel(symptomText);

  return {
    primarySymptom,
    recommendedSpecialty: specialty,
    matchConfidence: confidence,
    urgencyLevel: urgency,
    recommendation: generateRecommendation(specialty, urgency, primarySymptom)
  };
};

/**
 * Generate recommendation text based on analysis
 */
export const generateRecommendation = (specialty, urgency, primarySymptom) => {
  const recommendations = {
    critical: `⚠️ CRITICAL: Seek immediate emergency care. Call emergency services (911/112).`,
    urgent: `⏰ URGENT: You should see a ${specialty} specialist as soon as possible.`,
    medium: `📋 Schedule an appointment with ${specialty} for evaluation of ${primarySymptom}.`
  };

  return recommendations[urgency] || recommendations.medium;
};

/**
 * Filter hospitals by specialty
 */
export const filterHospitalsBySpecialty = (hospitals, specialty) => {
  if (!hospitals || !Array.isArray(hospitals)) {
    return [];
  }

  if (!specialty) {
    return hospitals;
  }

  return hospitals.filter(hospital => {
    if (!hospital.specialties || !Array.isArray(hospital.specialties)) {
      return false;
    }
    return hospital.specialties.some(spec => 
      spec.toLowerCase() === specialty.toLowerCase()
    );
  });
};

/**
 * Sort hospitals by distance
 */
export const sortHospitalsByDistance = (hospitals, userLocation) => {
  if (!hospitals || !Array.isArray(hospitals) || !userLocation) {
    return hospitals;
  }

  return hospitals.sort((a, b) => {
    const distA = calculateDistance(userLocation, a.location);
    const distB = calculateDistance(userLocation, b.location);
    return distA - distB;
  });
};

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
export const calculateDistance = (coord1, coord2) => {
  if (!coord1 || !coord2) return Infinity;

  const R = 6371; // Earth's radius in km
  const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1.lat * Math.PI) / 180) *
      Math.cos((coord2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default {
  matchSpecialtyBySymptom,
  getMatchConfidence,
  identifyPrimarySymptom,
  getUrgencyLevel,
  analyzeSymptomText,
  generateRecommendation,
  filterHospitalsBySpecialty,
  sortHospitalsByDistance,
  calculateDistance
};
