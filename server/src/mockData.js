/**
 * Mock Data for VitalRoute Platform
 * Contains realistic mock data for hospitals, ambulances, and doctors
 */

export const MOCK_HOSPITALS = [
  {
    id: 'hosp_001',
    name: 'City General Hospital',
    latitude: 37.7749,
    longitude: -122.4194,
    specialties: ['Emergency Medicine', 'Cardiology', 'Trauma Surgery', 'Neurology', 'Orthopedics'],
    icuBedsAvailable: 12,
    isTraumaCenter: true
  },
  {
    id: 'hosp_002',
    name: 'Regional Medical Center',
    latitude: 37.7849,
    longitude: -122.4094,
    specialties: ['Emergency Medicine', 'Pulmonology', 'Critical Care', 'Pediatrics'],
    icuBedsAvailable: 8,
    isTraumaCenter: false
  },
  {
    id: 'hosp_003',
    name: 'Community Health Hospital',
    latitude: 37.7649,
    longitude: -122.4294,
    specialties: ['Emergency Medicine', 'General Surgery', 'Internal Medicine', 'Obstetrics'],
    icuBedsAvailable: 5,
    isTraumaCenter: false
  },
  {
    id: 'hosp_004',
    name: 'Cardiac Care Institute',
    latitude: 37.7549,
    longitude: -122.4394,
    specialties: ['Cardiology', 'Cardiac Surgery', 'Emergency Medicine', 'Cardiac Rehabilitation'],
    icuBedsAvailable: 15,
    isTraumaCenter: true
  },
  {
    id: 'hosp_005',
    name: 'Metropolitan Trauma Center',
    latitude: 37.7949,
    longitude: -122.3994,
    specialties: ['Trauma Surgery', 'Emergency Medicine', 'Orthopedics', 'Neurosurgery', 'General Surgery'],
    icuBedsAvailable: 20,
    isTraumaCenter: true
  }
]

export const MOCK_AMBULANCES = [
  {
    id: 'amb_001',
    latitude: 37.7700,
    longitude: -122.4150,
    status: 'available'
  },
  {
    id: 'amb_002',
    latitude: 37.7800,
    longitude: -122.4100,
    status: 'en_route'
  },
  {
    id: 'amb_003',
    latitude: 37.7600,
    longitude: -122.4250,
    status: 'available'
  },
  {
    id: 'amb_004',
    latitude: 37.7900,
    longitude: -122.4000,
    status: 'available'
  },
  {
    id: 'amb_005',
    latitude: 37.7500,
    longitude: -122.4300,
    status: 'en_route'
  }
]

export const MOCK_DOCTORS = [
  {
    id: 'doc_001',
    name: 'Dr. Sarah Mitchell',
    specialty: 'Emergency Medicine',
    hospitalId: 'hosp_001',
    isAcceptingPatients: true
  },
  {
    id: 'doc_002',
    name: 'Dr. James Anderson',
    specialty: 'Cardiology',
    hospitalId: 'hosp_004',
    isAcceptingPatients: true
  },
  {
    id: 'doc_003',
    name: 'Dr. Maria Rodriguez',
    specialty: 'Trauma Surgery',
    hospitalId: 'hosp_005',
    isAcceptingPatients: false
  },
  {
    id: 'doc_004',
    name: 'Dr. Robert Chen',
    specialty: 'Pulmonology',
    hospitalId: 'hosp_002',
    isAcceptingPatients: true
  },
  {
    id: 'doc_005',
    name: 'Dr. Emily Watson',
    specialty: 'Neurology',
    hospitalId: 'hosp_001',
    isAcceptingPatients: true
  }
]

