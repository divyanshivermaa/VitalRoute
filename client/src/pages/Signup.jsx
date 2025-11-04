import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../services/api'
import { useAuth } from '../context/AuthContext'

const Signup = () => {
  const [step, setStep] = useState('form') // form | otp
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { setUser } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      await authService.signupInitiate({ fullName, email, phone, password })
      setStep('otp')
    } catch (e) {
      setError(e?.response?.data?.message || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await authService.signupVerify({ phone, otp })
      setUser(res.data.user)
      navigate('/profile')
    } catch (e) {
      setError(e?.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-primary mb-6">Sign Up</h1>
      {step === 'form' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Full Name</label>
            <input className="input-field" value={fullName} onChange={(e)=>setFullName(e.target.value)} placeholder="Enter your full name" required />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Email Address</label>
            <input type="email" className="input-field" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Enter your email" />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Phone Number</label>
            <input className="input-field" value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="Enter your phone" required />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Password</label>
            <input type="password" className="input-field" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Create a strong password" required />
            <p className="text-xs text-gray-500 mt-1">Min 10 chars, mixed case, number, and symbol.</p>
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Confirm Password</label>
            <input type="password" className="input-field" value={confirmPassword} onChange={(e)=>setConfirmPassword(e.target.value)} placeholder="Re-enter your password" required />
          </div>
          {error && <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700">{error}</div>}
          <button type="submit" disabled={loading} className="btn-accent w-full disabled:opacity-50">{loading ? 'Sending OTP...' : 'Sign Up'}</button>
        </form>
      )}
      {step === 'otp' && (
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Enter OTP</label>
            <input className="input-field" value={otp} onChange={(e)=>setOtp(e.target.value)} placeholder="6-digit code" required />
          </div>
          {error && <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700">{error}</div>}
          <button type="submit" disabled={loading} className="btn-accent w-full disabled:opacity-50">{loading ? 'Verifying...' : 'Verify & Create Account'}</button>
        </form>
      )}
      <div className="flex items-center justify-between mt-4 text-sm">
        <Link to="/login" className="text-accent hover:underline">Already have an account? Log In</Link>
      </div>
    </div>
  )
}

export default Signup



