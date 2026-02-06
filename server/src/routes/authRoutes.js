import express from 'express'
import { body } from 'express-validator'
import {
  signupInitiate,
  verifyOtp,
  login,
  me,
  logout,
  forgotPasswordInitiate,
  forgotPasswordVerify,
  setUserRole
} from '../controllers/authController.js'
import { auth } from '../middleware/authMiddleware.js'

const router = express.Router()

// Validation chains
const phoneValidator = body('phone').optional().isString().trim().isLength({ min: 8, max: 20 })
const emailValidator = body('email').optional().isEmail().normalizeEmail()
const nameValidator = body('fullName').isString().trim().isLength({ min: 2, max: 120 })
const passwordValidator = body('password').isString().isLength({ min: 10 })

router.post('/signup/initiate', [nameValidator, emailValidator, phoneValidator, passwordValidator], signupInitiate)
router.post('/signup/verify', [emailValidator, phoneValidator, body('otp').isString().isLength({ min: 4, max: 8 })], verifyOtp)
router.post('/login', [emailValidator, phoneValidator, passwordValidator], login)
router.get('/me', auth, me)
router.post('/logout', logout)
router.post('/forgot/initiate', [phoneValidator], forgotPasswordInitiate)
router.post('/forgot/verify', [phoneValidator, body('otp').isString(), body('newPassword').isString().isLength({ min: 10 })], forgotPasswordVerify)
router.post('/set-role', [emailValidator, body('role').isString()], setUserRole)

export default router



