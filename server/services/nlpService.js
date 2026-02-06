/**
 * NLP Symptom Search Service
 * This service contains placeholder functions for:
 * - Natural language processing of symptom descriptions
 * - Symptom extraction and classification
 * - Medical facility matching
 * - Severity assessment
 */

import { GoogleGenerativeAI } from '@google/generative-ai'
const genAI = process.env.GOOGLE_API_KEY ? new GoogleGenerativeAI(process.env.GOOGLE_API_KEY) : null
const geminiModel = genAI ? genAI.getGenerativeModel({ model: 'gemini-2.5-flash-latest' }) : null

/**
 * Placeholder function for NLP API call (e.g., OpenAI, healthcare NLP service)
 * In production, this would use OpenAI API, healthcare-specific NLP models, etc.
 */
const analyzeSymptomsWithNLP = async (query) => {
    // PLACEHOLDER: Replace with actual NLP API call
    // Example: OpenAI GPT API, Healthcare NLP API, etc.

    // Simulated NLP analysis with better symptom mapping
    const symptoms = []
    const lowerQuery = query.toLowerCase()

    // Enhanced symptom extraction that matches CSV data
    const symptomMapping = {
        // Vertigo related
        'vertigo': 'spinning_movements',
        'spinning': 'spinning_movements',
        'dizzy': 'spinning_movements',
        'dizziness': 'spinning_movements',
        
        // Gastrointestinal
        'vomiting': 'vomiting',
        'vomit': 'vomiting',
        'nausea': 'nausea',
        'nauseous': 'nausea',
        
        // Pain related
        'headache': 'headache',
        'head pain': 'headache',
        'migraine': 'headache',
        
        // Skin related
        'skin rash': 'skin_rash',
        'rash': 'skin_rash',
        'pimples': 'pus_filled_pimples',
        'acne': 'pus_filled_pimples',
        'blackheads': 'blackheads',
        'scarring': 'scurring',
        'scars': 'scurring',
        'itching': 'itching',
        'itchy': 'itching',
        'nodal skin eruptions': 'nodal_skin_eruptions',
        'skin eruption': 'nodal_skin_eruptions',
        'dischromic patches': 'dischromic _patches',
        'discolored patches': 'dischromic _patches',
        
        // General symptoms
        'fever': 'high_fever',
        'temperature': 'high_fever',
        'high temperature': 'high_fever',
        'chills': 'chills',
        'shivering': 'shivering',
        'shiver': 'shivering',
        'fatigue': 'fatigue',
        'tired': 'fatigue',
        'exhausted': 'fatigue',
        'lethargy': 'lethargy',
        'lethargic': 'lethargy',
        'restlessness': 'restlessness',
        'restless': 'restlessness',
        
        // Liver/jaundice related
        'yellowish skin': 'yellowish_skin',
        'yellow skin': 'yellowish_skin',
        'jaundice': 'yellowish_skin',
        'yellow eyes': 'yellowish_skin',
        
        // Abdominal related
        'abdominal pain': 'abdominal_pain',
        'stomach pain': 'abdominal_pain',
        'belly pain': 'abdominal_pain',
        'stomach swelling': 'swelling_of_stomach',
        'swelling': 'swelling_of_stomach',
        'bloated': 'swelling_of_stomach',
        'bloating': 'swelling_of_stomach',
        
        // Systemic symptoms
        'muscle wasting': 'muscle_wasting',
        'muscle loss': 'muscle_wasting',
        'muscle weakness': 'muscle_weakness',
        'weak muscles': 'muscle_weakness',
        'weight loss': 'weight_loss',
        'losing weight': 'weight_loss',
        
        // Throat related
        'patches in throat': 'patches_in_throat',
        'sore throat': 'patches_in_throat',
        'throat patches': 'patches_in_throat',
        'ulcers on tongue': 'ulcers_on_tongue',
        'tongue ulcers': 'ulcers_on_tongue',
        
        // HIV related
        'extra marital contacts': 'extra_marital_contacts',
        
        // Chest related
        'chest pain': 'chest_pain',
        'chest': 'chest_pain',
        'chest discomfort': 'chest_pain',
        
        // Breathing related
        'breathing': 'shortness_of_breath',
        'breath': 'shortness_of_breath',
        'shortness of breath': 'shortness_of_breath',
        'difficulty breathing': 'shortness_of_breath',
        'can\'t breathe': 'shortness_of_breath',
        'breathlessness': 'breathlessness',
        'breathless': 'breathlessness',
        
        // Cold/Allergy related
        'continuous sneezing': 'continuous_sneezing',
        'sneezing': 'continuous_sneezing',
        'sneeze': 'continuous_sneezing',
        'watering from eyes': 'watering_from_eyes',
        'watery eyes': 'watering_from_eyes',
        'eyes watering': 'watering_from_eyes',
        'cough': 'cough',
        
        // Joint related
        'swelling joints': 'swelling_joints',
        'joint swelling': 'swelling_joints',
        'joint pain': 'joint_pain',
        'painful joints': 'swelling_joints',
        'stiff neck': 'stiff_neck',
        'neck stiffness': 'stiff_neck',
        'movement stiffness': 'movement_stiffness',
        'stiff movement': 'movement_stiffness',
        
        // Back related
        'back pain': 'back_pain',
        'backache': 'back_pain',
        
        // Limb related
        'weakness in limbs': 'weakness_in_limbs',
        'weak limbs': 'weakness_in_limbs',
        'limb weakness': 'weakness_in_limbs',
        
        // Digestive related
        'constipation': 'constipation',
        'constipated': 'constipation',
        'pain during bowel movements': 'pain_during_bowel_movements',
        'painful bowel movement': 'pain_during_bowel_movements',
        'pain in anal region': 'pain_in_anal_region',
        'anal pain': 'pain_in_anal_region',
        'bloody stool': 'bloody_stool',
        'blood in stool': 'bloody_stool',
        'diarrhea': 'diarrhoea',
        'diarrhoea': 'diarrhoea',
        'sunken eyes': 'sunken_eyes',
        'dehydration': 'dehydration',
        'dehydrated': 'dehydration',
        
        // Other symptoms
        'sweating': 'sweating',
        'sweat': 'sweating',
        'stomach pain': 'stomach_pain',
        'acidity': 'acidity',
        'acid reflux': 'acidity',
        'heartburn': 'acidity',
        'burning micturition': 'burning_micturition',
        'burning urination': 'burning_micturition',
        'painful urination': 'burning_micturition',
        
        // General pain fallbacks
        'pain': 'pain',
        'ache': 'pain',
        'aching': 'pain',
        'hurt': 'pain',
        'hurting': 'pain'
    }

    // Check for mapped symptoms first
    for (const [key, value] of Object.entries(symptomMapping)) {
        if (lowerQuery.includes(key)) {
            symptoms.push(value)
            console.log(`Matched symptom: "${key}" -> "${value}"`)
        }
    }

    console.log(`Extracted symptoms from query "${query}":`, symptoms);

    // If no specific symptoms found, extract general terms
    if (symptoms.length === 0) {
        symptoms.push('General Symptoms')
    }

    return {
        symptoms: [...new Set(symptoms)], // Remove duplicates
        entities: extractMedicalEntities(query),
        sentiment: analyzeSentiment(query)
    }
}

/**
 * Placeholder function to extract medical entities
 */
const extractMedicalEntities = (query) => {
    // PLACEHOLDER: Use named entity recognition (NER) model
    const entities = {
        bodyParts: [],
        conditions: [],
        medications: []
    }

    const bodyParts = ['chest', 'head', 'stomach', 'back', 'arm', 'leg', 'throat']
    const conditions = ['pain', 'fever', 'infection', 'injury', 'burn']

    bodyParts.forEach(part => {
        if (query.toLowerCase().includes(part)) {
            entities.bodyParts.push(part)
        }
    })

    conditions.forEach(condition => {
        if (query.toLowerCase().includes(condition)) {
            entities.conditions.push(condition)
        }
    })

    return entities
}

/**
 * Severity analysis with weighted risk heuristics
 */
const analyzeSentiment = (query) => {
    const text = (query || '').toLowerCase()

    // High-risk clinical terms and red flags (weighted)
    const weights = [
        { kw: ['cardiac arrest', 'heart attack', 'myocardial infarction', 'stroke', 'anaphylaxis', 'sepsis'], w: 10 },
        { kw: ['unconscious', 'not breathing', 'no pulse', 'cyanosis'], w: 10 },
        { kw: ['severe chest pain', 'crushing chest pain', 'radiating to arm', 'radiating to jaw'], w: 8 },
        { kw: ['shortness of breath', 'difficulty breathing', "can't breathe", 'cant breathe', 'wheezing severe'], w: 7 },
        { kw: ['heavy bleeding', 'profuse bleeding', "bleeding won't stop", 'bleeding wont stop'], w: 7 },
        { kw: ['head injury', 'loss of consciousness', 'confusion sudden', 'slurred speech', 'facial droop', 'weakness one side'], w: 8 },
        // Neurological hemorrhage specific terms
        { kw: ['brain hemorrhage', 'brain haemorrhage', 'intracranial hemorrhage', 'intracranial haemorrhage', 'brain bleed', 'subarachnoid hemorrhage', 'subdural hematoma', 'epidural hematoma'], w: 10 },
        { kw: ['poisoning', 'overdose'], w: 7 },
        { kw: ['high fever', 'fever 103', 'fever 104', 'very high fever'], w: 4 },
        // Hepatic severe conditions
        { kw: ['acute liver failure', 'hepatic failure', 'hepatic encephalopathy', 'gi bleeding with liver disease'], w: 8 },
        { kw: ['liver infection', 'hepatitis with jaundice', 'severe jaundice'], w: 5 },
        // Oncology: escalate when acute red flags present; baseline elevate for cancer mentions
        { kw: ['metastatic cancer', 'cancer with severe pain', 'cancer with bleeding', 'neutropenic fever'], w: 8 },
        { kw: ['cancer', 'malignancy', 'tumor'], w: 3 },
        { kw: ['severe', 'unbearable', 'excruciating', 'extreme'], w: 5 },
        { kw: ['critical', 'emergency', 'urgent'], w: 4 },
        { kw: ['worse', 'getting worse', 'worsening'], w: 3 },
        { kw: ['chest pain', 'palpitations', 'irregular heartbeat'], w: 3 }
    ]

    let score = 0
    for (const group of weights) {
        for (const k of group.kw) {
            if (text.includes(k)) score += group.w
        }
    }

    // Modifiers
    if (/(sudden(ly)?|all of a sudden)/.test(text)) score += 2
    if (/(faint(ed)?|dizzy|collapse(d)?)/.test(text)) score += 2
    if (/(for|since)\s+\d+\s*(hour|hours)/.test(text)) score += 1

    // Downgrade if explicitly mild, but not below zero
    if (/(mild|slight|a little)/.test(text)) score = Math.max(0, score - 2)
    if (/moderate/.test(text)) score = Math.max(score, 2)

    // Map score to severity
    let severity = 'Low'
    if (score >= 9) severity = 'Critical'
    else if (score >= 5) severity = 'High'
    else if (score >= 2) severity = 'Moderate'

    const confidence = Math.min(0.55 + score / 12, 0.95)
    return { severity, confidence }
}

/**
 * Placeholder function to match facilities based on symptoms
 * In production, this would query a facility database with specialties
 */
const findMatchingFacilities = async (symptoms, severity, entities) => {
    // PLACEHOLDER: Replace with actual facility database query
    // This would match symptoms to hospital specialties

    const facilities = []

    // Simulate facility matching
    if (symptoms.some(s => s.includes('Chest') || s.includes('Heart'))) {
        facilities.push({
            name: 'City General Hospital - Cardiac Center',
            specialties: ['Cardiology', 'Emergency Medicine', 'Cardiac Surgery'],
            suitability: 'High',
            distance: 8.5,
            reason: 'Specialized cardiac care facility with 24/7 emergency cardiac unit'
        })
    }

    if (symptoms.some(s => s.includes('Breathing') || s.includes('Respiratory'))) {
        facilities.push({
            name: 'Regional Medical Center - Pulmonary Department',
            specialties: ['Pulmonology', 'Emergency Medicine', 'Critical Care'],
            suitability: 'High',
            distance: 12.3,
            reason: 'Advanced respiratory care and ICU facilities available'
        })
    }

    // Always include general emergency facilities
    facilities.push({
        name: 'Emergency Medical Center',
        specialties: ['Emergency Medicine', 'General Surgery', 'Trauma Care'],
        suitability: severity === 'Critical' ? 'High' : 'Medium',
        distance: 5.2,
        reason: 'Full-service emergency department with trauma capabilities'
    })

    // Sort by suitability and distance
    return facilities.sort((a, b) => {
        const suitabilityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 }
        if (suitabilityOrder[b.suitability] !== suitabilityOrder[a.suitability]) {
            return suitabilityOrder[b.suitability] - suitabilityOrder[a.suitability]
        }
        return a.distance - b.distance
    })
}

/**
 * Placeholder function to generate suggested actions
 */
const generateSuggestedActions = (symptoms, severity, entities) => {
    const actions = []

    if (severity === 'Critical') {
        actions.push('Call emergency services immediately (911)')
        actions.push('Do not drive yourself - use ambulance service')
    } else if (severity === 'High') {
        actions.push('Seek immediate medical attention')
        actions.push('Consider calling emergency services if symptoms worsen')
    } else {
        actions.push('Schedule an urgent appointment with a healthcare provider')
        actions.push('Monitor symptoms and seek care if they worsen')
    }

    if (symptoms.some(s => s.includes('Chest'))) {
        actions.push('Avoid physical exertion until evaluated')
    }

    if (symptoms.some(s => s.includes('Breathing'))) {
        actions.push('Stay in a well-ventilated area')
        actions.push('Sit upright if experiencing difficulty breathing')
    }

    actions.push('Bring relevant medical history and current medications')

    return actions
}

/**
 * Main function to analyze symptoms using NLP
 */
export const analyzeSymptoms = async (query) => {
    try {
        // Step 1: Analyze symptoms with NLP
        const nlpResult = await analyzeSymptomsWithNLP(query)

        // Step 2: Determine severity (Gemini if available; fallback to heuristic)
        let severity = nlpResult.sentiment.severity
        let severityExplanation = 'Symptoms are mild but should be monitored.'
        let criticalScore =
            severity === 'Critical' ? 90 :
                severity === 'High' ? 70 :
                    severity === 'Moderate' ? 40 : 15
        let diseases = []
        if (geminiModel) {
            const prompt = `You are a clinical triage assistant. Given the patient's free-text symptoms, produce a structured triage assessment.\n\nReturn ONLY strict JSON (no prose):\n{\n  "severity": "Critical | High | Moderate | Low",\n  "explanation": "short reason",\n  "criticalScore": 0-100 integer (higher means more critical),\n  "diseases": [\n    { "name": "string", "probability": 0-1 number },\n    { "name": "string", "probability": 0-1 number },\n    { "name": "string", "probability": 0-1 number }\n  ]\n}\n\nSymptoms: ${query}`
            try {
                const result = await geminiModel.generateContent(prompt)
                const resp = await result.response
                const text = resp.text().trim()
                const json = JSON.parse(text)
                severity = json.severity
                severityExplanation = json.explanation || severityExplanation
                if (Number.isFinite(json.criticalScore)) {
                    criticalScore = Math.max(0, Math.min(100, Math.round(json.criticalScore)))
                }
                if (Array.isArray(json.diseases)) {
                    diseases = json.diseases
                        .filter(d => d && typeof d.name === 'string')
                        .slice(0, 5)
                }
            } catch (e) {
                console.error('Google API call or JSON parsing failed:', e)
                severity = nlpResult.sentiment.severity
                severityExplanation =
                    severity === 'Critical' ? 'Symptoms indicate a potentially life-threatening condition requiring immediate emergency care.' :
                        severity === 'High' ? 'Symptoms are serious and require urgent medical attention.' :
                            severity === 'Moderate' ? 'Symptoms should be evaluated by a healthcare professional soon.' :
                                'Symptoms are mild but should be monitored.'
                criticalScore =
                    severity === 'Critical' ? 90 :
                        severity === 'High' ? 70 :
                            severity === 'Moderate' ? 40 : 15
            }
        } else {
            severity = nlpResult.sentiment.severity
            severityExplanation =
                severity === 'Critical' ? 'Symptoms indicate a potentially life-threatening condition requiring immediate emergency care.' :
                    severity === 'High' ? 'Symptoms are serious and require urgent medical attention.' :
                        severity === 'Moderate' ? 'Symptoms should be evaluated by a healthcare professional soon.' :
                            'Symptoms are mild but should be monitored.'
            criticalScore =
                severity === 'Critical' ? 90 :
                    severity === 'High' ? 70 :
                        severity === 'Moderate' ? 40 : 15
        }

        // Step 3: Find matching facilities
        const recommendedFacilities = await findMatchingFacilities(
            nlpResult.symptoms,
            severity,
            nlpResult.entities
        )

        // Step 4: Generate suggested actions
        const suggestedActions = generateSuggestedActions(
            nlpResult.symptoms,
            severity,
            nlpResult.entities
        )

        // Step 5: Generate insights
        const insights = `Analysis identified ${nlpResult.symptoms.length} primary symptom(s) with ${severity.toLowerCase()} severity. ` +
            `Based on natural language processing, ${recommendedFacilities.length} suitable medical facility(ies) have been identified. ` +
            `Recommended action is to ${suggestedActions[0].toLowerCase()}.`

        // Return analysis result
        return {
            success: true,
            query,
            identifiedSymptoms: nlpResult.symptoms,
            severity,
            severityExplanation,
            criticalScore,
            diseases,
            recommendedFacilities,
            suggestedActions,
            insights,
            entities: nlpResult.entities,
            timestamp: new Date().toISOString()
        }
    } catch (error) {
        console.error('Symptom analysis error:', error)
        throw new Error(`Failed to analyze symptoms: ${error.message}`)
    }
}

