import { 
  initializeHospitalEmbeddings, 
  enhancedSymptomAnalysis, 
  hybridSearch, 
  semanticSearch,
  simulateRealTimeAvailability 
} from '../../services/enhancedAIService.js';

// Mock hospital data (in real implementation, this would come from database)
const MOCK_HOSPITALS = [
  {
    id: '1',
    name: 'Apollo Hospitals',
    specialties: ['Cardiology', 'Neurology', 'Emergency Medicine', 'Trauma Surgery'],
    location: 'Chennai, Tamil Nadu',
    latitude: 13.0827,
    longitude: 80.2707,
    rating: 4.5,
    services: ['Emergency Care', 'ICU', 'Cardiac Care', 'Neurosurgery']
  },
  {
    id: '2', 
    name: 'Fortis Healthcare',
    specialties: ['Orthopedics', 'Emergency Medicine', 'General Surgery'],
    location: 'Delhi, NCR',
    latitude: 28.6139,
    longitude: 77.2090,
    rating: 4.3,
    services: ['Emergency Care', 'Orthopedic Surgery', 'Diagnostic Services']
  },
  {
    id: '3',
    name: 'AIIMS Delhi',
    specialties: ['Multi-Specialty', 'Emergency Medicine', 'Trauma Center'],
    location: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.2090,
    rating: 4.7,
    services: ['Emergency Care', 'Trauma Center', 'All Specialties']
  }
];

// Initialize embeddings on server start
let embeddingsInitialized = false;

const ensureEmbeddingsInitialized = async () => {
  if (!embeddingsInitialized) {
    await initializeHospitalEmbeddings(MOCK_HOSPITALS);
    embeddingsInitialized = true;
  }
};

// Enhanced symptom analysis endpoint
export const analyzeSymptomsEnhanced = async (req, res) => {
  try {
    const { query, userLocation } = req.body;
    
    if (!query) {
      return res.status(400).json({ 
        success: false, 
        message: 'Query is required' 
      });
    }

    await ensureEmbeddingsInitialized();
    
    const analysis = await enhancedSymptomAnalysis(query, userLocation);
    
    // Add real-time availability
    if (analysis.recommendedFacilities) {
      analysis.recommendedFacilities = simulateRealTimeAvailability(
        analysis.recommendedFacilities
      );
    }
    
    res.json({
      success: true,
      ...analysis,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Enhanced symptom analysis error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to analyze symptoms', 
      error: error.message 
    });
  }
};

// Semantic hospital search endpoint
export const searchHospitalsSemantic = async (req, res) => {
  try {
    const { query, filters } = req.body;
    
    if (!query) {
      return res.status(400).json({ 
        success: false, 
        message: 'Search query is required' 
      });
    }

    await ensureEmbeddingsInitialized();
    
    const results = await hybridSearch(query, MOCK_HOSPITALS, filters);
    
    // Add real-time availability
    const resultsWithAvailability = simulateRealTimeAvailability(results);
    
    res.json({
      success: true,
      query,
      results: resultsWithAvailability,
      total: resultsWithAvailability.length,
      searchMethod: 'hybrid-semantic',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Semantic hospital search error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to search hospitals', 
      error: error.message 
    });
  }
};

// Hospital recommendation system
export const getPersonalizedRecommendations = async (req, res) => {
  try {
    const { 
      symptoms, 
      userLocation, 
      preferences = {}, 
      medicalHistory = [] 
    } = req.body;
    
    await ensureEmbeddingsInitialized();
    
        // Handle both array and string inputs for symptoms
    let symptomsQuery = '';
    if (Array.isArray(symptoms)) {
      symptomsQuery = symptoms.join(', ');
    } else if (typeof symptoms === 'string') {
      symptomsQuery = symptoms;
    } else {
      throw new Error('Symptoms must be a string or an array of strings');
    }
    
    if (!symptomsQuery.trim()) {
      throw new Error('No symptoms provided');
    }
    
    // Analyze symptoms
    const analysis = await enhancedSymptomAnalysis(symptomsQuery, userLocation);
    
    // Apply user preferences
    let recommendations = analysis.recommendedFacilities || [];
    
    if (preferences.preferredSpecialties) {
      recommendations = recommendations.filter(h => 
        h.specialties?.some(s => 
          preferences.preferredSpecialties.includes(s)
        )
      );
    }
    
    if (preferences.maxDistance) {
      recommendations = recommendations.filter(h => 
        h.distance <= preferences.maxDistance
      );
    }
    
    if (preferences.minRating) {
      recommendations = recommendations.filter(h => 
        h.rating >= preferences.minRating
      );
    }
    
    // Add real-time availability
    recommendations = simulateRealTimeAvailability(recommendations);
    
    res.json({
      success: true,
      symptoms,
      userLocation,
      analysis,
      recommendations,
      personalizationFactors: {
        symptoms: true,
        location: !!userLocation,
        preferences: Object.keys(preferences).length > 0,
        medicalHistory: medicalHistory.length > 0
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Personalized recommendations error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to get recommendations', 
      error: error.message 
    });
  }
};

// Advanced filtering endpoint
export const getAdvancedSearchResults = async (req, res) => {
  try {
    const {
      query,
      filters = {
        specialties: [],
        services: [],
        rating: 0,
        distance: 50,
        availability: {
          emergency: null,
          icuBeds: null,
          generalBeds: null,
          maxWaitTime: null
        }
      },
      sortBy = 'relevance',
      page = 1,
      limit = 10
    } = req.body;
    
    await ensureEmbeddingsInitialized();
    
    let results = await hybridSearch(query, MOCK_HOSPITALS, filters);
    
    // Apply advanced filters
    if (filters.specialties?.length > 0) {
      results = results.filter(h => 
        h.specialties?.some(s => 
          filters.specialties.includes(s)
        )
      );
    }
    
    if (filters.services?.length > 0) {
      results = results.filter(h => 
        h.services?.some(s => 
          filters.services.includes(s)
        )
      );
    }
    
    // Add availability and filter by it
    results = simulateRealTimeAvailability(results);
    
    if (filters.availability.emergency !== null) {
      results = results.filter(h => 
        h.availability.emergency === filters.availability.emergency
      );
    }
    
    if (filters.availability.icuBeds !== null) {
      results = results.filter(h => 
        h.availability.icuBeds >= filters.availability.icuBeds
      );
    }
    
    if (filters.availability.generalBeds !== null) {
      results = results.filter(h => 
        h.availability.generalBeds >= filters.availability.generalBeds
      );
    }
    
    if (filters.availability.maxWaitTime !== null) {
      results = results.filter(h => 
        h.availability.waitTime <= filters.availability.maxWaitTime
      );
    }
    
    // Sort results
    const sortOptions = {
      relevance: (a, b) => (b.combinedScore || 0) - (a.combinedScore || 0),
      distance: (a, b) => (a.distance || 0) - (b.distance || 0),
      rating: (a, b) => (b.rating || 0) - (a.rating || 0),
      waitTime: (a, b) => (a.availability?.waitTime || 0) - (b.availability?.waitTime || 0)
    };
    
    const sortFn = sortOptions[sortBy] || sortOptions.relevance;
    results.sort(sortFn);
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedResults = results.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      query,
      filters,
      sortBy,
      pagination: {
        page,
        limit,
        total: results.length,
        totalPages: Math.ceil(results.length / limit)
      },
      results: paginatedResults,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Advanced search error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to perform advanced search', 
      error: error.message 
    });
  }
};

// Real-time availability check
export const checkRealTimeAvailability = async (req, res) => {
  try {
    const { hospitalIds } = req.body;
    
    if (!hospitalIds || !Array.isArray(hospitalIds)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Hospital IDs array is required' 
      });
    }
    
    await ensureEmbeddingsInitialized();
    
    const hospitals = MOCK_HOSPITALS.filter(h => 
      hospitalIds.includes(h.id)
    );
    
    const availabilityData = simulateRealTimeAvailability(hospitals);
    
    res.json({
      success: true,
      availability: availabilityData.map(h => ({
        id: h.id,
        name: h.name,
        availability: h.availability
      })),
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Availability check error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to check availability', 
      error: error.message 
    });
  }
};
