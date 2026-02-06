/**
 * Hospital Controller
 * Handles all hospital-related operations
 */

import axios from 'axios';
import Hospital from '../models/Hospital.js';
import User from '../models/User.js';
import { asyncHandler, ValidationError, NotFoundError } from '../utils/errorHandler.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { validateEmail } from '../utils/validation.js';

/**
 * GET /api/hospitals/profile
 * Get hospital profile
 */
export const getHospitalProfile = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findOne({ user: req.user._id }).populate('doctors', '-password');
  
  if (!hospital) {
    throw new NotFoundError('Hospital profile not found');
  }

  sendSuccess(res, hospital);
});

/**
 * PUT /api/hospitals/profile
 * Update hospital profile
 */
export const updateHospitalProfile = asyncHandler(async (req, res) => {
  const { name, address, contact, facilities, specialties } = req.body;

  if (!name || !address || !contact) {
    throw new ValidationError('Name, address, and contact are required');
  }

  const hospital = await Hospital.findOneAndUpdate(
    { user: req.user._id },
    {
      name: name.trim(),
      address: address.trim(),
      contact: contact.trim(),
      facilities: facilities || [],
      specialties: specialties || []
    },
    { new: true, runValidators: true }
  );

  if (!hospital) {
    throw new NotFoundError('Hospital not found');
  }

  sendSuccess(res, hospital, 'Hospital profile updated successfully');
});

/**
 * GET /api/hospitals/doctors
 * Get hospital's doctors
 */
export const getHospitalDoctors = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findOne({ user: req.user._id });
  
  if (!hospital) {
    throw new NotFoundError('Hospital not found');
  }

  const doctors = await User.find({ 
    _id: { $in: hospital.doctors },
    role: 'doctor' 
  }).select('-password -otpCode -otpExpiresAt');

  sendSuccess(res, doctors);
});

/**
 * POST /api/hospitals/doctors
 * Add a doctor to hospital
 */
export const addDoctor = asyncHandler(async (req, res) => {
  const { email, name, specialization } = req.body;

  if (!email || !name || !specialization) {
    throw new ValidationError('Email, name, and specialization are required');
  }

  validateEmail(email);

  // Check if doctor already exists
  let doctor = await User.findOne({ email, role: 'doctor' });
  
  if (!doctor) {
    // Create new doctor user if not exists
    doctor = await User.create({
      fullName: name,
      email,
      role: 'doctor',
      isVerified: true,
      passwordHash: 'temp-hash', // Will need to be set by doctor on first login
      specialization
    });
  }

  // Add doctor to hospital
  const hospital = await Hospital.findOneAndUpdate(
    { user: req.user._id },
    { $addToSet: { doctors: doctor._id } },
    { new: true, runValidators: true }
  );

  if (!hospital) {
    throw new NotFoundError('Hospital not found');
  }

  sendSuccess(res, {
    _id: doctor._id,
    name: doctor.fullName,
    email: doctor.email,
    specialization: doctor.specialization
  }, 'Doctor added successfully', 201);
});

/**
 * DELETE /api/hospitals/doctors/:id
 * Remove a doctor from hospital
 */
export const deleteDoctor = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const hospital = await Hospital.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { doctors: id } },
    { new: true }
  );

  if (!hospital) {
    throw new NotFoundError('Hospital not found');
  }

  sendSuccess(res, null, 'Doctor removed successfully');
});

/**
 * PUT /api/hospitals/beds
 * Update bed count and breakdown
 */
export const updateBedCount = asyncHandler(async (req, res) => {
  const { availableBeds, totalBeds, bedBreakdown } = req.body;

  if (availableBeds === undefined || totalBeds === undefined) {
    throw new ValidationError('Please provide both availableBeds and totalBeds');
  }

  if (availableBeds > totalBeds) {
    throw new ValidationError('Available beds cannot exceed total beds');
  }

  const hospital = await Hospital.findOneAndUpdate(
    { user: req.user._id },
    {
      availableBeds: Number(availableBeds),
      totalBeds: Number(totalBeds),
      ...(bedBreakdown && { bedBreakdown })
    },
    { new: true, runValidators: true }
  );

  if (!hospital) {
    throw new NotFoundError('Hospital not found');
  }

  sendSuccess(res, {
    availableBeds: hospital.availableBeds,
    totalBeds: hospital.totalBeds,
    bedBreakdown: hospital.bedBreakdown
  }, 'Bed information updated successfully');
});

/**
 * GET /api/hospitals/recommendations
 * Get hospital recommendations based on location
 */
export const getHospitalRecommendations = asyncHandler(async (req, res) => {
  const { lat, lng: lon, pincode } = req.query;
  
  if (!lat || !lon) {
    throw new ValidationError('Latitude (lat) and longitude (lng) parameters are required');
  }

  if (pincode && !/^\d{6}$/.test(pincode)) {
    throw new ValidationError('Pincode must be a 6-digit number');
  }

  try {
    // Prepare request parameters for Python service
    const params = {
      lat: parseFloat(lat),
      lon: parseFloat(lon),
      radius: 30, // Default 30km radius
      ...(pincode && { pincode })
    };

    // Call the Python microservice
    const response = await axios.get('http://localhost:8000/api/data/hospitals', { params });

    sendSuccess(res, {
      count: response.data.length,
      hospitals: response.data
    });
  } catch (error) {
    console.error('Error fetching hospital recommendations:', error.message);
    
    const statusCode = error.response?.status || 500;
    const errorMessage = error.response?.data?.detail || 
                        error.response?.data?.message || 
                        'Error fetching hospital recommendations';
    
    throw new Error(errorMessage);
  }
});

/**
 * GET /api/hospitals/stats
 * Get hospital statistics dashboard
 */
export const getHospitalStats = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findOne({ user: req.user._id });
  
  if (!hospital) {
    throw new NotFoundError('Hospital not found');
  }

  const occupiedBeds = hospital.totalBeds - hospital.availableBeds;
  const occupancyPercentage = hospital.totalBeds > 0 ? ((occupiedBeds / hospital.totalBeds) * 100).toFixed(1) : 0;

  sendSuccess(res, {
    totalBeds: hospital.totalBeds,
    availableBeds: hospital.availableBeds,
    occupiedBeds,
    occupancyPercentage,
    bedBreakdown: hospital.bedBreakdown,
    doctorCount: hospital.doctors?.length || 0,
    facilitiesCount: hospital.facilities?.length || 0,
    specialtiesCount: hospital.specialties?.length || 0
  });
});
