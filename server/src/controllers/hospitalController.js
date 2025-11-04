import axios from 'axios';
import asyncHandler from 'express-async-handler';

// @desc    Get hospital recommendations
// @route   GET /api/hospitals/recommendations
// @access  Public
const getHospitalRecommendations = asyncHandler(async (req, res) => {
    const { lat, lng: lon, pincode } = req.query;
    
    // Validate coordinates
    if (!lat || !lon) {
        res.status(400);
        throw new Error('Please provide both latitude (lat) and longitude (lng) parameters');
    }

    // Validate pincode format if provided (6 digits)
    if (pincode && !/^\d{6}$/.test(pincode)) {
        res.status(400);
        throw new Error('Pincode must be a 6-digit number');
    }

    try {
        // Prepare request parameters
        const params = {
            lat: parseFloat(lat),
            lon: parseFloat(lon),
            radius: 30, // Default 30km radius
            ...(pincode && { pincode }) // Only include pincode if provided
        };

        // Call the Python microservice
        const response = await axios.get('http://localhost:8000/api/data/hospitals', { params });

        // Return the data from the Python service
        res.json({
            success: true,
            count: response.data.length,
            data: response.data
        });
    } catch (error) {
        console.error('Error fetching hospital data:', error.message);
        
        // More detailed error handling
        const statusCode = error.response?.status || 500;
        const errorMessage = error.response?.data?.detail || 
                           error.response?.data?.message || 
                           error.message || 
                           'Error fetching hospital data';
        
        res.status(statusCode);
        throw new Error(errorMessage);
    }
});

export { getHospitalRecommendations };
