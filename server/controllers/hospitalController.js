import asyncHandler from 'express-async-handler';
import Hospital from '../models/Hospital.js';
import Doctor from '../models/Doctor.js';

// @desc    Get hospital profile
// @route   GET /api/hospitals/profile
// @access  Private/Hospital
export const getHospitalProfile = asyncHandler(async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.hospital._id).select('-password');
    
    if (!hospital) {
      res.status(404);
      throw new Error('Hospital not found');
    }
    
    res.json(hospital);
  } catch (error) {
    console.error('Error in getHospitalProfile:', error);
    res.status(500).json({
      message: error.message || 'Failed to fetch hospital profile',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @desc    Get all doctors for a hospital
// @route   GET /api/hospitals/doctors
// @access  Private/Hospital
export const getDoctors = asyncHandler(async (req, res) => {
  try {
    console.log('Fetching doctors for hospital:', req.hospital._id);
    const doctors = await Doctor.find({ hospital: req.hospital._id });
    console.log(`Found ${doctors.length} doctors for hospital ${req.hospital._id}`);
    res.json(doctors);
  } catch (error) {
    console.error('Error in getDoctors:', error);
    res.status(500).json({ 
      message: 'Failed to fetch doctors',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @desc    Add a new doctor
// @route   POST /api/hospitals/doctors
// @access  Private/Hospital
export const addDoctor = asyncHandler(async (req, res) => {
  try {
    console.log('Received request to add doctor:', req.body);
    
    const { name, specialty, experienceYears, timings, isAcceptingPatients } = req.body;

    // Validate required fields
    if (!name || !specialty || !experienceYears || !timings) {
      console.error('Missing required fields');
      res.status(400);
      throw new Error('Please include all required fields');
    }

    const doctor = new Doctor({
      name,
      specialty,
      experienceYears,
      timings,
      isAcceptingPatients: isAcceptingPatients !== false, // Default to true if not provided
      hospital: req.hospital._id
    });

    const createdDoctor = await doctor.save();
    console.log('Successfully created doctor:', createdDoctor);
    
    res.status(201).json(createdDoctor);
  } catch (error) {
    console.error('Error in addDoctor:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to add doctor',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @desc    Delete a doctor
// @route   DELETE /api/hospitals/doctors/:id
// @access  Private/Hospital
export const deleteDoctor = asyncHandler(async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      res.status(404);
      throw new Error('Doctor not found');
    }

    // Verify the doctor belongs to the hospital making the request
    if (doctor.hospital.toString() !== req.hospital._id.toString()) {
      res.status(401);
      throw new Error('Not authorized to delete this doctor');
    }

    await doctor.remove();
    res.json({ message: 'Doctor removed' });
  } catch (error) {
    console.error('Error in deleteDoctor:', error);
    res.status(500).json({
      message: error.message || 'Failed to delete doctor',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @desc    Update bed count
// @route   PUT /api/hospitals/beds
// @access  Private/Hospital
export const updateBedCount = asyncHandler(async (req, res) => {
  try {
    const { bedCount } = req.body;
    
    if (bedCount === undefined || bedCount === null) {
      res.status(400);
      throw new Error('Please provide bed count');
    }

    const hospital = await Hospital.findById(req.hospital._id);
    
    if (!hospital) {
      res.status(404);
      throw new Error('Hospital not found');
    }

    hospital.icuBedsAvailable = bedCount;
    await hospital.save();
    
    res.json({ 
      message: 'Bed count updated successfully',
      icuBedsAvailable: hospital.icuBedsAvailable
    });
  } catch (error) {
    console.error('Error in updateBedCount:', error);
    res.status(500).json({
      message: error.message || 'Failed to update bed count',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});
