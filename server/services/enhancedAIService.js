import { GoogleGenerativeAI } from '@google/generative-ai';
import { analyzeSymptoms } from './nlpService.js';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_KEY);
const geminiModel = genAI.getGenerativeModel({ model: 'gemini-pro' });

// Semantic search embeddings cache
const semanticCache = new Map();
const hospitalEmbeddings = new Map();

// Initialize hospital embeddings for semantic search
const initializeHospitalEmbeddings = async (hospitals) => {
  console.log('🧠 Initializing semantic search embeddings...');
  
  for (const hospital of hospitals) {
    const embeddingText = `${hospital.name} ${hospital.specialties?.join(' ')} ${hospital.location || ''} ${hospital.services?.join(' ') || ''}`.toLowerCase();
    
    try {
      const embedding = await generateEmbedding(embeddingText);
      hospitalEmbeddings.set(hospital.id || hospital.name, {
        ...hospital,
        embedding,
        searchText: embeddingText
      });
    } catch (error) {
      console.warn(`Failed to generate embedding for ${hospital.name}:`, error.message);
    }
  }
  
  console.log(`✅ Initialized embeddings for ${hospitalEmbeddings.size} hospitals`);
};

// Generate text embeddings using Gemini
const generateEmbedding = async (text) => {
  const cacheKey = text.toLowerCase().trim();
  
  if (semanticCache.has(cacheKey)) {
    return semanticCache.get(cacheKey);
  }

  try {
    const prompt = `Generate a semantic embedding vector for this medical query: "${text}". 
    Return only a JSON array of 384 numbers between -1 and 1 representing the semantic meaning.`;
    
    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse the embedding array
    const embedding = JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim());
    
    if (Array.isArray(embedding) && embedding.length === 384) {
      semanticCache.set(cacheKey, embedding);
      return embedding;
    }
  } catch (error) {
    console.warn('Embedding generation failed:', error.message);
  }
  
  // Fallback: generate simple hash-based embedding
  return generateFallbackEmbedding(text);
};

// Fallback embedding generation
const generateFallbackEmbedding = (text) => {
  const embedding = new Array(384).fill(0);
  const words = text.toLowerCase().split(/\s+/);
  
  words.forEach((word, i) => {
    const hash = simpleHash(word);
    embedding[i % 384] = (hash % 200 - 100) / 100; // Normalize to -1 to 1
  });
  
  return embedding;
};

// Simple hash function for fallback
const simpleHash = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
};

// Calculate cosine similarity between embeddings
const cosineSimilarity = (embedding1, embedding2) => {
  if (embedding1.length !== embedding2.length) return 0;
  
  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;
  
  for (let i = 0; i < embedding1.length; i++) {
    dotProduct += embedding1[i] * embedding2[i];
    norm1 += embedding1[i] * embedding1[i];
    norm2 += embedding2[i] * embedding2[i];
  }
  
  if (norm1 === 0 || norm2 === 0) return 0;
  
  return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
};

// Enhanced semantic search
const semanticSearch = async (query, hospitals = []) => {
  try {
    const queryEmbedding = await generateEmbedding(query);
    const results = [];
    
    for (const [hospitalId, hospitalData] of hospitalEmbeddings) {
      const similarity = cosineSimilarity(queryEmbedding, hospitalData.embedding);
      
      if (similarity > 0.3) { // Threshold for relevance
        results.push({
          ...hospitalData,
          semanticScore: similarity,
          matchType: 'semantic'
        });
      }
    }
    
    return results.sort((a, b) => b.semanticScore - a.semanticScore);
  } catch (error) {
    console.error('Semantic search failed:', error);
    return [];
  }
};

// Hybrid search combining semantic and traditional methods
const hybridSearch = async (query, hospitals = [], filters = {}) => {
  try {
    // Get semantic results
    const semanticResults = await semanticSearch(query, hospitals);
    
    // Get traditional keyword results
    const keywordResults = traditionalKeywordSearch(query, hospitals);
    
    // Merge and deduplicate results
    const allResults = new Map();
    
    // Add semantic results with higher weight
    semanticResults.forEach(hospital => {
      allResults.set(hospital.id || hospital.name, {
        ...hospital,
        combinedScore: hospital.semanticScore * 0.7
      });
    });
    
    // Add keyword results
    keywordResults.forEach(hospital => {
      const existing = allResults.get(hospital.id || hospital.name);
      if (existing) {
        existing.combinedScore += hospital.keywordScore * 0.3;
        existing.matchType = 'hybrid';
      } else {
        allResults.set(hospital.id || hospital.name, {
          ...hospital,
          combinedScore: hospital.keywordScore * 0.3,
          matchType: 'keyword'
        });
      }
    });
    
    // Apply filters
    let filteredResults = Array.from(allResults.values());
    
    if (filters.specialty) {
      filteredResults = filteredResults.filter(h => 
        h.specialties?.some(s => s.toLowerCase().includes(filters.specialty.toLowerCase()))
      );
    }
    
    if (filters.distance) {
      filteredResults = filteredResults.filter(h => h.distance <= filters.distance);
    }
    
    if (filters.rating) {
      filteredResults = filteredResults.filter(h => h.rating >= filters.rating);
    }
    
    // Sort by combined score
    return filteredResults.sort((a, b) => b.combinedScore - a.combinedScore);
    
  } catch (error) {
    console.error('Hybrid search failed:', error);
    return traditionalKeywordSearch(query, hospitals);
  }
};

// Traditional keyword search as fallback
const traditionalKeywordSearch = (query, hospitals = []) => {
  const keywords = query.toLowerCase().split(/\s+/);
  const results = [];
  
  hospitals.forEach(hospital => {
    let score = 0;
    const searchText = `${hospital.name} ${hospital.specialties?.join(' ')} ${hospital.location || ''}`.toLowerCase();
    
    keywords.forEach(keyword => {
      if (searchText.includes(keyword)) {
        score += 1;
      }
    });
    
    if (score > 0) {
      results.push({
        ...hospital,
        keywordScore: score / keywords.length,
        matchType: 'keyword'
      });
    }
  });
  
  return results.sort((a, b) => b.keywordScore - a.keywordScore);
};

// Enhanced symptom analysis with semantic search
const enhancedSymptomAnalysis = async (query, userLocation = null) => {
  try {
    // Get basic symptom analysis
    const basicAnalysis = await analyzeSymptoms(query);
    
    // Enhance with semantic search for hospitals
    if (basicAnalysis.success && basicAnalysis.recommendedFacilities) {
      const enhancedFacilities = await hybridSearch(
        query, 
        basicAnalysis.recommendedFacilities,
        { specialty: basicAnalysis.specialty }
      );
      
      basicAnalysis.recommendedFacilities = enhancedFacilities;
      basicAnalysis.searchMethod = 'enhanced-semantic';
    }
    
    // Add personalized recommendations based on location
    if (userLocation && basicAnalysis.recommendedFacilities) {
      basicAnalysis.recommendedFacilities = basicAnalysis.recommendedFacilities.map(facility => ({
        ...facility,
        personalizedScore: calculatePersonalizedScore(facility, userLocation, basicAnalysis.severity)
      })).sort((a, b) => b.personalizedScore - a.personalizedScore);
    }
    
    return basicAnalysis;
  } catch (error) {
    console.error('Enhanced symptom analysis failed:', error);
    return await analyzeSymptoms(query); // Fallback to basic analysis
  }
};

// Calculate personalized score based on user context
const calculatePersonalizedScore = (facility, userLocation, severity) => {
  let score = facility.semanticScore || facility.keywordScore || 0;
  
  // Distance factor (closer is better)
  if (facility.distance && userLocation) {
    const distanceScore = Math.max(0, 1 - (facility.distance / 50)); // 50km as max distance
    score += distanceScore * 0.3;
  }
  
  // Severity matching
  if (severity === 'Critical' && facility.specialties?.includes('Emergency Medicine')) {
    score += 0.2;
  }
  
  // Rating factor
  if (facility.rating) {
    score += (facility.rating / 5) * 0.1;
  }
  
  return Math.min(1, score); // Cap at 1.0
};

// Real-time availability simulation
const simulateRealTimeAvailability = (hospitals) => {
  return hospitals.map(hospital => ({
    ...hospital,
    availability: {
      emergency: Math.random() > 0.3, // 70% chance ER is available
      icuBeds: Math.floor(Math.random() * 10),
      generalBeds: Math.floor(Math.random() * 50),
      waitTime: Math.floor(Math.random() * 120), // minutes
      lastUpdated: new Date().toISOString()
    }
  }));
};

export {
  initializeHospitalEmbeddings,
  enhancedSymptomAnalysis,
  hybridSearch,
  semanticSearch,
  simulateRealTimeAvailability,
  generateEmbedding
};
