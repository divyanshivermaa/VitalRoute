import User from '../models/User.js';
import Hospital from '../models/Hospital.js';
import asyncHandler from 'express-async-handler';

export const debugGetUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-passwordHash -otpCode').limit(10);
  const hospitals = await Hospital.find().limit(10);
  
  res.json({
    users: users.map(u => u.toPublicJSON()),
    hospitals: hospitals
  });
});
