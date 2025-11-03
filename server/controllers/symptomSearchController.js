import { analyzeSymptoms } from '../services/nlpService.js'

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

    // Call NLP service (placeholder implementation)
    const result = await analyzeSymptoms(query.trim())

    res.json(result)
  } catch (error) {
    console.error('Symptom search error:', error)
    res.status(500).json({
      message: 'Failed to analyze symptoms',
      error: error.message
    })
  }
}

