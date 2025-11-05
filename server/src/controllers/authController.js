import bcrypt from 'bcrypt'
import User from '../models/User.js'

const OTP_TTL_MIN = 10
const BCRYPT_ROUNDS = 12

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000))

const setSession = (req, user) => {
  req.session.userId = user._id.toString()
}

export const signupInitiate = async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body

    // Basic server-side validation
    const passwordOk = typeof password === 'string' && password.length >= 10 && /[a-z]/i.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password)
    
    // Support both email and phone signup
    if (!fullName || (!email && !phone) || !passwordOk) {
      return res.status(400).json({ message: 'Invalid input - name, email/phone and strong password required' })
    }

    // Check if user exists by email or phone
    const query = email ? { email } : { phone }
    const existing = await User.findOne(query)
    if (existing && existing.isVerified) {
      return res.status(409).json({ message: 'Account already exists' })
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
    const otp = generateOtp()
    const otpExpiresAt = new Date(Date.now() + OTP_TTL_MIN * 60 * 1000)

    const user = existing ? Object.assign(existing, { fullName, email, phone, passwordHash, otpCode: otp, otpPurpose: 'signup', otpExpiresAt })
                          : new User({ fullName, email, phone, passwordHash, isVerified: false, otpCode: otp, otpPurpose: 'signup', otpExpiresAt })
    await user.save()

    // Log OTP in dev mode
    if (process.env.NODE_ENV !== 'production') {
      if (email) {
        console.log(`\n========================================`)
        console.log(`[OTP][signup] EMAIL VERIFICATION`)
        console.log(`Email: ${email}`)
        console.log(`OTP Code: ${otp}`)
        console.log(`Expires in: ${OTP_TTL_MIN} minutes`)
        console.log(`========================================\n`)
      } else {
        console.log(`[OTP][signup] phone=${phone} code=${otp}`)
      }
    }

    return res.json({ success: true, message: email ? 'OTP sent to email' : 'OTP sent to phone' })
  } catch (e) {
    console.error('signupInitiate error:', e)
    return res.status(500).json({ message: 'Signup failed' })
  }
}

export const verifyOtp = async (req, res) => {
  try {
    const { phone, email, otp } = req.body
    
    // Find user by email or phone
    const query = email ? { email } : { phone }
    const user = await User.findOne(query)
    
    if (!user || !user.otpCode || user.otpPurpose !== 'signup') {
      return res.status(400).json({ message: 'No OTP pending for this account' })
    }
    if (user.otpCode !== otp || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' })
    }
    user.isVerified = true
    user.otpCode = null
    user.otpPurpose = null
    user.otpExpiresAt = null
    await user.save()

    setSession(req, user)
    return res.json({ success: true, user: user.toPublicJSON() })
  } catch (e) {
    console.error('verifyOtp error:', e)
    return res.status(500).json({ message: 'Verification failed' })
  }
}

export const login = async (req, res) => {
  try {
    const { phone, email, password } = req.body
    
    // Support login with email or phone
    const query = email ? { email } : { phone }
    const user = await User.findOne(query)
    
    if (!user || !user.isVerified) {
      return res.status(400).json({ message: 'Invalid credentials' })
    }
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' })
    setSession(req, user)
    return res.json({ success: true, user: user.toPublicJSON() })
  } catch (e) {
    console.error('login error:', e)
    return res.status(500).json({ message: 'Login failed' })
  }
}

export const me = async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ message: 'Unauthorized' })
    const user = await User.findById(req.session.userId)
    if (!user) return res.status(401).json({ message: 'Unauthorized' })
    return res.json({ success: true, user: user.toPublicJSON() })
  } catch (e) {
    return res.status(500).json({ message: 'Failed' })
  }
}

export const logout = async (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('vr.sid')
    res.json({ success: true })
  })
}

export const forgotPasswordInitiate = async (req, res) => {
  try {
    const { phone } = req.body
    const user = await User.findOne({ phone })
    if (!user) return res.status(200).json({ success: true }) // do not leak
    const otp = generateOtp()
    user.otpCode = otp
    user.otpPurpose = 'reset'
    user.otpExpiresAt = new Date(Date.now() + OTP_TTL_MIN * 60 * 1000)
    await user.save()
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[OTP][reset] phone=${phone} code=${otp}`)
    }
    return res.json({ success: true, message: 'OTP sent' })
  } catch (e) {
    console.error('forgotPasswordInitiate error:', e)
    return res.status(500).json({ message: 'Failed to initiate reset' })
  }
}

export const forgotPasswordVerify = async (req, res) => {
  try {
    const { phone, otp, newPassword } = req.body
    const user = await User.findOne({ phone })
    if (!user || user.otpPurpose !== 'reset' || user.otpCode !== otp || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' })
    }
    const passwordOk = typeof newPassword === 'string' && newPassword.length >= 10 && /[a-z]/i.test(newPassword) && /\d/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword)
    if (!passwordOk) return res.status(400).json({ message: 'Weak password' })
    user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS)
    user.otpCode = null
    user.otpPurpose = null
    user.otpExpiresAt = null
    await user.save()
    return res.json({ success: true })
  } catch (e) {
    console.error('forgotPasswordVerify error:', e)
    return res.status(500).json({ message: 'Failed to reset password' })
  }
}



