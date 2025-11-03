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

// --- LLM Simulation: Comprehensive Symptom Analysis ---
export const getSymptomAnalysis = async (symptomText) => {
  const text = (symptomText || '').trim()
  const lower = text.toLowerCase()

  let identified = 'Symptoms'
  if (lower.includes('chest')) identified = 'Chest Pain'
  else if (lower.includes('breath')) identified = 'Breathing Difficulty'
  else if (lower.includes('fever')) identified = 'Fever'
  else if (lower.includes('headache')) identified = 'Headache'

  const briefSummary = [
    `Heading: Identified Issues`,
    `Point: Possible causes based on input.`,
    `Point: Risk factors.`
  ]

  const seek = (lower.includes('severe') || lower.includes('chest') || lower.includes('shortness'))
    ? 'Yes, advise seeking professional help immediately.'
    : 'Yes, advise seeking professional help soon.'

  const reasons = []
  if (lower.includes('chest')) reasons.push('Cardiac ischemia', 'Musculoskeletal strain')
  if (lower.includes('breath')) reasons.push('Asthma exacerbation', 'Pulmonary infection')
  if (lower.includes('fever')) reasons.push('Viral infection', 'Bacterial infection')
  if (reasons.length === 0) reasons.push('Non-specific etiology', 'Recommend clinical evaluation')

  return {
    summaryTitle: `Potential Concerns for ${identified}`,
    briefSummary,
    seekMedicalCheckup: seek,
    possibleReasons: reasons
  }
}

// --- Nearby Recommendations Endpoint ---
import { MOCK_HOSPITALS } from '../mockData.js'

// Simple in-memory caches with TTL
const cacheStore = {
  geocode: new Map(), // key: q:<text> -> { value, ts }
  overpass: new Map(), // key: lat,lon,radius -> { value, ts },
  rating: new Map() // key: hospitalName -> { value, ts }
}
const now = () => Date.now()
const isFresh = (ts, ttl) => (now() - ts) < ttl
const TTL_MS = 5 * 60 * 1000

const getCoordinates = async (locationName) => {
  // If real geocoding is enabled, use OpenStreetMap Nominatim
  if (process.env.USE_REAL_PLACES === 'true') {
    try {
      const cacheKey = `q:${locationName}`
      const cached = cacheStore.geocode.get(cacheKey)
      if (cached && isFresh(cached.ts, TTL_MS)) return cached.value
      const q = encodeURIComponent(locationName)
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${q}&limit=1`
      const res = await fetch(url, { headers: { 'User-Agent': 'VitalRoute/1.0 (hackathon-demo)' } })
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data) && data[0]) {
          const value = { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) }
          cacheStore.geocode.set(cacheKey, { value, ts: now() })
          return value
        }
      }
    } catch (e) {
      console.warn('Nominatim geocoding failed, falling back to static mapping:', e.message)
    }
  }
  const key = (locationName || '').toLowerCase().trim()
  if (key.includes('ghaziabad')) return { lat: 28.66, lon: 77.44 }
  if (key.includes('delhi')) return { lat: 28.61, lon: 77.20 }
  if (key.includes('noida')) return { lat: 28.57, lon: 77.32 }
  if (key.includes('gurugram') || key.includes('gurgaon')) return { lat: 28.46, lon: 77.03 }
  return { lat: 28.61, lon: 77.21 }
}

const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

const deriveSpecialty = (symptom) => {
  const s = (symptom || '').toLowerCase()
  if (s.includes('chest') || s.includes('heart') || s.includes('cardiac')) return 'Cardiology'
  if (s.includes('breath') || s.includes('cough') || s.includes('respir')) return 'Pulmonology'
  if (s.includes('injury') || s.includes('trauma') || s.includes('accident')) return 'Trauma Surgery'
  if (s.includes('head') || s.includes('seizure') || s.includes('stroke')) return 'Neurology'
  return 'Emergency Medicine'
}

// Optional Google Places rating fetch (if API key provided)
const fetchPlaceRating = async (hospitalName) => {
  const key = hospitalName.toLowerCase()
  const cached = cacheStore.rating.get(key)
  if (cached && isFresh(cached.ts, TTL_MS)) return cached.value
  const apiKey = process.env.GOOGLE_PLACES_API_KEY
  if (!apiKey) {
    // Mock rating 3.8 - 4.9
    const mock = Math.round((3.8 + Math.random() * 1.1) * 10) / 10
    cacheStore.rating.set(key, { value: mock, ts: now() })
    return mock
  }
  try {
    const query = encodeURIComponent(hospitalName + ' hospital India')
    const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${query}&key=${apiKey}`
    const res = await fetch(url)
    if (res.ok) {
      const data = await res.json()
      const rating = data.results?.[0]?.rating
      if (typeof rating === 'number') {
        cacheStore.rating.set(key, { value: rating, ts: now() })
        return rating
      }
    }
  } catch (e) {
    console.warn('Places rating fetch failed:', e.message)
  }
  const fallback = Math.round((4.0 + Math.random() * 0.8) * 10) / 10
  cacheStore.rating.set(key, { value: fallback, ts: now() })
  return fallback
}

export const getNearbyRecommendations = async (req, res) => {
  try {
    const { origin, patientCondition } = req.body || {}
    if (!origin || typeof origin !== 'string') {
      return res.status(400).json({ message: 'origin is required' })
    }

    const coords = await getCoordinates(origin)
    const specialty = deriveSpecialty(patientCondition)

    // If real places enabled, query Overpass for hospitals near origin
    if (process.env.USE_REAL_PLACES === 'true') {
      try {
        // Overpass: hospitals within 10km
        const radius = 10000
        const overpassKey = `${coords.lat.toFixed(4)},${coords.lon.toFixed(4)},${radius}`
        let elements
        const cached = cacheStore.overpass.get(overpassKey)
        if (cached && isFresh(cached.ts, TTL_MS)) {
          elements = cached.value
        } else {
          const query = `data=[out:json][timeout:25];(
          node["amenity"="hospital"](around:${radius},${coords.lat},${coords.lon});
          way["amenity"="hospital"](around:${radius},${coords.lat},${coords.lon});
          relation["amenity"="hospital"](around:${radius},${coords.lat},${coords.lon});
        );out center 20;`
          const url = `https://overpass-api.de/api/interpreter?${query}`
          const resOverpass = await fetch(url, { headers: { 'User-Agent': 'VitalRoute/1.0 (hackathon-demo)' } })
          if (!resOverpass.ok) throw new Error(`Overpass ${resOverpass.status}`)
          const data = await resOverpass.json()
          elements = Array.isArray(data.elements) ? data.elements : []
          cacheStore.overpass.set(overpassKey, { value: elements, ts: now() })
        }

        // Compute ETA using OSRM; fallback to Haversine if OSRM fails
        const hospitals = elements.map(el => {
          const lat = el.lat || el.center?.lat
          const lon = el.lon || el.center?.lon
          const name = el.tags?.name || 'Unnamed Hospital'
          if (lat == null || lon == null) return null
          return { name, lat, lon }
        }).filter(Boolean)

        const withMetrics = []
        for (const h of hospitals.slice(0, 20)) {
          let km = null
          let etaMin = null
          try {
            const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${coords.lon},${coords.lat};${h.lon},${h.lat}?overview=false`
            const r = await fetch(osrmUrl, { headers: { 'User-Agent': 'VitalRoute/1.0 (hackathon-demo)' } })
            if (r.ok) {
              const j = await r.json()
              const route = j.routes?.[0]
              if (route) {
                km = Math.round((route.distance / 1000) * 100) / 100
                etaMin = Math.round(route.duration / 60)
              }
            }
          } catch {}
          if (km == null) km = Number(haversineKm(coords.lat, coords.lon, h.lat, h.lon).toFixed(2))
          // Resolve rating (real via Places if key, else mock)
          const rating = await fetchPlaceRating(h.name)
          // Approximate bed data (mock) — real integration would hit government APIs
          const beds = { general: Math.floor(Math.random() * 8), icu: Math.floor(Math.random() * 3) }
          withMetrics.push({
            name: h.name,
            specialties: ['Emergency Medicine'],
            distance: km,
            etaMin: etaMin ?? Math.round((km / 40) * 60),
            rating,
            beds
          })
        }

        const top = withMetrics
          .sort((a, b) => (a.distance - b.distance) || (b.rating - a.rating))
          .slice(0, 5)
        return res.json({ success: true, specialty, recommendations: top })
      } catch (e) {
        console.warn('Overpass query failed, falling back to mock hospitals:', e.message)
      }
    }

    // Fallback: mock hospitals with computed distances
    const scoredRaw = MOCK_HOSPITALS.map(h => {
      const distance = haversineKm(coords.lat, coords.lon, h.latitude, h.longitude)
      const hasSpecialty = h.specialties.some(sp => sp.toLowerCase().includes(specialty.toLowerCase()))
      const rating = Math.round((3.8 + Math.random() * 1.1) * 10) / 10
      const beds = { general: Math.max(0, Math.floor((h.icuBedsAvailable * 2) - Math.random() * 3)), icu: h.icuBedsAvailable }
      return {
        name: h.name,
        specialties: h.specialties,
        distance: Number(distance.toFixed(2)),
        rating,
        beds,
        specialtyScore: hasSpecialty ? 0 : 1
      }
    })

    const scored = scoredRaw
      .sort((a, b) => (a.specialtyScore - b.specialtyScore) || (a.distance - b.distance) || (b.rating - a.rating))
      .slice(0, 5)

    return res.json({ success: true, specialty, recommendations: scored })
  } catch (error) {
    console.error('Nearby recommendations error:', error)
    res.status(500).json({ message: 'Failed to fetch recommendations', error: error.message })
  }
}

