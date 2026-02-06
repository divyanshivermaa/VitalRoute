import { analyzeSymptoms } from '../services/nlpService.js';
import SymptomSearchModel from '../models/SymptomSearch.js';
import { findMatchingDiseases } from '../services/diseaseDataService.js';

/**
 * Analyze symptoms using NLP
 * POST /api/symptom-search
 */
export const searchSymptoms = async (req, res) => {
  try {
    const { query } = req.body

    // Validation
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return res.status(400).json({
        message: 'Query string is required'
      })
    }

    // Call NLP service to analyze symptoms
    const result = await analyzeSymptoms(query.trim());
    
    // Find matching diseases based on identified symptoms
    const matchingDiseases = findMatchingDiseases(result.identifiedSymptoms);
    
    // Add disease information to the result
    result.matchingDiseases = matchingDiseases;

    // AI-powered intelligent response generation
    const generateAIResponse = async (query, diseases, severity) => {
      if (diseases && diseases.length > 0) {
        const topDisease = diseases[0];
        
        // Create intelligent AI summary based on matched diseases
        const aiSummary = {
          summaryTitle: `Analysis for "${query}"`,
          briefSummary: generateIntelligentSummary(query, diseases, severity),
          seekMedicalCheckup: getMedicalAdvice(diseases, severity),
          possibleReasons: diseases.slice(0, 3).map(d => `${d.name} (${d.matchPercentage}% match)`),
          confidence: calculateConfidence(diseases),
          recommendations: generateRecommendations(diseases),
          severity: severity
        };
        
        return aiSummary;
      }
      
      // Fallback AI response when no diseases match
      return generateFallbackAIResponse(query, severity);
    };

    // Generate intelligent, contextual summary
    const generateIntelligentSummary = (query, diseases, severity) => {
      const topDisease = diseases[0];
      const symptoms = extractUserSymptoms(query);
      
      let summary = [];
      
      // Opening analysis
      if (diseases.length === 1 && topDisease.matchPercentage > 50) {
        summary.push(`Based on your symptoms "${symptoms.join(', ')}", the analysis strongly indicates **${topDisease.name}**.`);
        summary.push('');
        summary.push(`**Understanding ${topDisease.name}:**`);
        summary.push(topDisease.description);
      } else if (diseases.length > 1) {
        summary.push(`Your symptoms "${symptoms.join(', ')}" suggest several possible conditions. Here's what the analysis indicates:`);
        summary.push('');
        
        // Show top 2-3 possibilities with confidence levels
        diseases.slice(0, 3).forEach((disease, index) => {
          const confidence = disease.matchPercentage > 60 ? 'High' : disease.matchPercentage > 30 ? 'Moderate' : 'Low';
          summary.push(`**${index + 1}. ${disease.name}** (${confidence} confidence: ${disease.matchPercentage}%)`);
          if (disease.matchPercentage > 40) {
            summary.push(`   ${disease.description.substring(0, 150)}...`);
          }
          summary.push('');
        });
      }
      
      // Add symptom analysis
      summary.push('**Symptom Analysis:**');
      symptoms.forEach(symptom => {
        const relatedDiseases = diseases.filter(d => d.matchedSymptoms && d.matchedSymptoms.includes(symptom));
        if (relatedDiseases.length > 0) {
          summary.push(`• "${symptom}" is commonly associated with: ${relatedDiseases.map(d => d.name).join(', ')}`);
        }
      });
      
      // Add contextual advice
      summary.push('');
      summary.push('**Next Steps:**');
      if (severity === 'Critical' || severity === 'High') {
        summary.push('⚠️ **Seek immediate medical attention** given the severity of your symptoms.');
        summary.push('Contact emergency services or visit the nearest emergency department.');
      } else if (topDisease.matchPercentage > 60) {
        summary.push('Schedule a consultation with a healthcare provider for proper diagnosis and treatment.');
        summary.push('Monitor your symptoms and note any changes or worsening.');
      } else {
        summary.push('Monitor your symptoms for 24-48 hours.');
        summary.push('If symptoms persist or worsen, consult a healthcare professional.');
      }
      
      return summary;
    };

    // Extract symptoms from user query
    const extractUserSymptoms = (query) => {
      const symptomKeywords = ['pain', 'ache', 'fever', 'cough', 'rash', 'nausea', 'vomiting', 'dizzy', 'headache', 'fatigue', 'itching', 'swelling', 'breathing', 'chest', 'stomach'];
      const found = [];
      
      symptomKeywords.forEach(keyword => {
        if (query.toLowerCase().includes(keyword)) {
          found.push(keyword);
        }
      });
      
      return found.length > 0 ? found : ['general symptoms'];
    };

    // Get medical advice based on diseases and severity
    const getMedicalAdvice = (diseases, severity) => {
      if (severity === 'Critical' || severity === 'High') {
        return 'Yes, seek immediate medical attention.';
      }
      
      const topDisease = diseases[0];
      if (topDisease.matchPercentage > 70) {
        return 'Yes, consult a healthcare professional soon.';
      } else if (topDisease.matchPercentage > 40) {
        return 'Consider medical consultation if symptoms persist.';
      } else {
        return 'Monitor symptoms and seek care if they worsen.';
      }
    };

    // Calculate overall confidence
    const calculateConfidence = (diseases) => {
      if (diseases.length === 0) return 'Low';
      
      const avgMatch = diseases.reduce((sum, d) => sum + d.matchPercentage, 0) / diseases.length;
      if (avgMatch > 60) return 'High';
      if (avgMatch > 30) return 'Moderate';
      return 'Low';
    };

    // Generate personalized recommendations
    const generateRecommendations = (diseases) => {
      const recommendations = new Set();
      
      diseases.forEach(disease => {
        if (disease.precautions) {
          disease.precautions.forEach(p => recommendations.add(p));
        }
      });
      
      return Array.from(recommendations).slice(0, 5);
    };

    // Fallback AI response
    const generateFallbackAIResponse = (query, severity) => {
      return {
        summaryTitle: `Symptom Analysis for "${query}"`,
        briefSummary: [
          `Based on your query about "${query}", this appears to be a general health inquiry.`,
          '',
          '**Analysis:**',
          'The symptoms described require proper medical evaluation for accurate diagnosis.',
          '',
          '**Recommendations:**',
          '• Monitor your symptoms closely',
          '• Note any changes or progression',
          '• Consider consulting a healthcare professional',
          '• Keep track of symptom duration and severity',
          '',
          '**Important:** This analysis is for informational purposes only and does not replace professional medical advice.'
        ],
        seekMedicalCheckup: 'Yes, consult a healthcare professional for proper evaluation.',
        possibleReasons: ['General health concern - requires medical evaluation'],
        confidence: 'Low',
        recommendations: ['Consult healthcare provider', 'Monitor symptoms'],
        severity: severity
      };
    };

    // Generate AI response
    result.summary = await generateAIResponse(query, result.matchingDiseases, result.severity);

    // Persist to MongoDB (best-effort)
    try {
      await SymptomSearchModel.create({
        query: result.query,
        identifiedSymptoms: result.identifiedSymptoms,
        severity: result.severity,
        severityExplanation: result.severityExplanation,
        recommendedFacilities: result.recommendedFacilities,
        suggestedActions: result.suggestedActions,
        insights: result.insights,
        entities: result.entities,
        timestamp: new Date(result.timestamp)
      })
    } catch (persistErr) {
      console.warn('SymptomSearch persistence warning:', persistErr.message)
    }

    res.json(result)
  } catch (error) {
    console.error('Symptom search error:', error)
    res.status(500).json({
      message: 'Failed to analyze symptoms',
      error: error.message
    })
  }
}

// Get recent symptom searches
export const getRecentSymptomSearches = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '10', 10), 50)
    const items = await SymptomSearchModel.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean()
    res.json({ success: true, items })
  } catch (error) {
    console.error('Fetch recent symptom searches error:', error)
    res.status(500).json({ message: 'Failed to fetch recent symptom searches', error: error.message })
  }
}

