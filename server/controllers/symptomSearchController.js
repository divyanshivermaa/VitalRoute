import { analyzeSymptoms } from '../services/nlpService.js'
import SymptomSearchModel from '../models/SymptomSearch.js'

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

    // Enriched AI-style summary simulation for hackathon UI
    const lower = query.trim().toLowerCase()

    const buildEnrichedSummary = () => {
      // Headache
      if (lower.includes('headache') || lower.includes('head pain')) {
        return {
          summaryTitle: 'Potential Concerns for Headache',
          briefSummary: [
            'Headaches vary by type, severity, and duration (30 minutes to days).',
            'Most are not serious and resolve on their own.',
            'Common causes: stress, dehydration, poor posture, lack of sleep, eye strain.',
            'Other triggers: skipping meals, illness (cold/flu), caffeine withdrawal.',
            'Tension-type headaches are most common; dull/tight pain on both sides.',
            'Self-care: hydration, rest, OTC pain relievers (paracetamol/ibuprofen).',
            'Compresses: cold on forehead or warm on neck may help.',
            'Reduce alcohol, manage screen time, avoid skipping meals.',
            'Keep a headache diary to identify patterns and triggers.',
            'See a GP if frequent or worsening despite treatment.',
            'Also see a GP if accompanied by nausea, vomiting, light/noise sensitivity, or visual aura.',
            'Seek urgent care for sudden severe pain, post-head injury, jaw pain, blurred vision, numbness, weakness, confusion, or speech difficulty.',
            'Urgent care also for high fever, neck stiffness, or loss of consciousness.'
          ],
          seekMedicalCheckup: (lower.includes('severe') || lower.includes('sudden'))
            ? 'Yes, advise seeking professional help immediately.'
            : 'Yes, advise seeking professional help soon.',
          possibleReasons: [
            'Tension-type headache',
            'Migraine (with/without aura)',
            'Dehydration or caffeine withdrawal',
            'Vision strain or poor posture',
            'Viral or bacterial illness'
          ]
        }
      }

      // Chest pain / cardiac
      if (lower.includes('chest')) {
        return {
          summaryTitle: 'Potential Concerns for Chest Pain',
          briefSummary: [
            'Chest discomfort may indicate cardiac or non-cardiac causes.',
            'Concerning features: pressure, tightness, radiation to arm/jaw, sweating, shortness of breath.',
            'If mild and known non-cardiac: rest, avoid exertion, monitor symptoms.',
            'New, severe, or persistent chest pain warrants immediate evaluation.'
          ],
          seekMedicalCheckup: 'Yes, advise seeking professional help immediately.',
          possibleReasons: [
            'Cardiac ischemia (angina/MI)',
            'Musculoskeletal strain',
            'Gastroesophageal reflux',
            'Anxiety/panic',
            'Pulmonary causes'
          ]
        }
      }

      // Breathing difficulty
      if (lower.includes('shortness') || lower.includes('breath') || lower.includes('breathing')) {
        return {
          summaryTitle: 'Potential Concerns for Breathing Difficulty',
          briefSummary: [
            'Dyspnea can be respiratory, cardiac, or systemic.',
            'Common triggers: asthma, infection, anxiety, deconditioning.',
            'Self-care: sit upright, use prescribed inhalers if applicable, seek fresh air.',
            'Urgent signs: severe breathlessness, chest pain, cyanosis, or confusion.'
          ],
          seekMedicalCheckup: 'Yes, advise seeking professional help immediately.',
          possibleReasons: [
            'Asthma exacerbation',
            'Pneumonia or bronchitis',
            'Heart failure',
            'Pulmonary embolism',
            'Anxiety-related breathing'
          ]
        }
      }

      // Fever
      if (lower.includes('fever') || lower.includes('temperature')) {
        return {
          summaryTitle: 'Potential Concerns for Fever',
          briefSummary: [
            'Fever suggests underlying infection or inflammation.',
            'Self-care: hydration, rest, antipyretics (paracetamol).',
            'See a GP if fever lasts > 3 days, is very high, or has severe associated symptoms.',
            'Urgent signs: fever with neck stiffness, confusion, chest pain, or shortness of breath.'
          ],
          seekMedicalCheckup: 'Yes, advise seeking professional help soon.',
          possibleReasons: [
            'Viral infection (e.g., influenza)',
            'Bacterial infection',
            'Medication reaction',
            'Inflammatory conditions'
          ]
        }
      }

      // Default generic summary
      return {
        summaryTitle: 'Potential Concerns for Reported Symptoms',
        briefSummary: [
          'The description suggests multiple possible causes.',
          'Next steps: monitor symptoms, hydrate, rest, and consider OTC relief as appropriate.',
          'Seek professional assessment if symptoms persist, worsen, or are severe.'
        ],
        seekMedicalCheckup: 'Yes, advise seeking professional help soon.',
        possibleReasons: [
          'Self-limited condition',
          'Underlying infection or inflammation',
          'Needs clinical correlation'
        ]
      }
    }

    const llmSummary = buildEnrichedSummary()

    const responsePayload = { ...result, ...llmSummary }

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

    res.json(responsePayload)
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

