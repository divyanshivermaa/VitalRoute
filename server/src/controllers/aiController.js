/**
 * Match specialty based on symptom keywords
 * POST /api/match_specialty
 * 
 * Request body should contain:
 * - symptom: string
 */
export const matchSpecialty = async (req, res) => {
  try {
    const { symptom } = req.body

    // Validation
    if (!symptom || typeof symptom !== 'string') {
      return res.status(400).json({
        message: 'symptom string is required'
      })
    }

    const symptomLower = symptom.toLowerCase().trim()

    // Keyword matching rules
    const specialtyMappings = {
      cardiology: [
        'chest pain', 'chest', 'heart', 'cardiac', 'heartbeat', 'palpitation',
        'shortness of breath', 'breathing difficulty', 'chest pressure',
        'heart attack', 'myocardial', 'angina'
      ],
      neurology: [
        'numbness', 'headache', 'migraine', 'seizure', 'convulsion',
        'dizziness', 'vertigo', 'confusion', 'memory loss', 'stroke',
        'paralysis', 'tremor', 'weakness', 'facial droop', 'speech difficulty',
        'numb', 'tingling', 'neuralgia'
      ],
      pulmonology: [
        'breathing', 'cough', 'wheezing', 'asthma', 'pneumonia',
        'respiratory', 'shortness of breath', 'difficulty breathing',
        'lung', 'chest tightness', 'sputum'
      ],
      trauma: [
        'injury', 'accident', 'trauma', 'fracture', 'broken', 'cut',
        'wound', 'bleeding', 'laceration', 'dislocation', 'sprain'
      ],
      orthopedics: [
        'joint pain', 'bone', 'fracture', 'sprain', 'dislocation',
        'back pain', 'knee pain', 'shoulder pain', 'hip pain'
      ],
      emergency: [
        'emergency', 'urgent', 'severe', 'critical', 'acute'
      ]
    }

    // Find matching specialty
    let matchedSpecialty = null
    let maxMatches = 0

    for (const [specialty, keywords] of Object.entries(specialtyMappings)) {
      let matchCount = 0
      for (const keyword of keywords) {
        if (symptomLower.includes(keyword)) {
          matchCount++
        }
      }
      if (matchCount > maxMatches) {
        maxMatches = matchCount
        matchedSpecialty = specialty.charAt(0).toUpperCase() + specialty.slice(1)
      }
    }

    // If no specific match, default to Emergency Medicine
    if (!matchedSpecialty) {
      matchedSpecialty = 'Emergency Medicine'
    }

    res.json({
      success: true,
      symptom: symptom.trim(),
      specialty: matchedSpecialty,
      matchConfidence: maxMatches > 0 ? 'high' : 'low'
    })
  } catch (error) {
    console.error('Specialty matching error:', error)
    res.status(500).json({
      message: 'Failed to match specialty',
      error: error.message
    })
  }
}

