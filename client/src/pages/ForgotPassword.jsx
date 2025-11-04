import { useState } from 'react'
import { authService } from '../services/api'

const ForgotPassword = () => {
  const [step, setStep] = useState('phone') // phone | otp
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSend = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await authService.forgotInitiate({ phone })
      setMessage('OTP sent to your phone.')
      setStep('otp')
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await authService.forgotVerify({ phone, otp, newPassword })
      setMessage('Password has been reset. You can now log in.')
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-primary mb-6">Forgot Password</h1>
      {step === 'phone' && (
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Phone Number</label>
            <input className="input-field" value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="Enter your registered phone" required />
          </div>
          {error && <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700">{error}</div>}
          {message && <div className="p-3 bg-green-50 border border-green-200 rounded text-green-700">{message}</div>}
          <button type="submit" disabled={loading} className="btn-accent w-full disabled:opacity-50">{loading ? 'Sending...' : 'Send OTP'}</button>
        </form>
      )}
      {step === 'otp' && (
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">OTP</label>
            <input className="input-field" value={otp} onChange={(e)=>setOtp(e.target.value)} placeholder="6-digit code" required />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">New Password</label>
            <input type="password" className="input-field" value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} placeholder="New strong password" required />
            <p className="text-xs text-gray-500 mt-1">Min 10 chars, mixed case, number, and symbol.</p>
          </div>
          {error && <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700">{error}</div>}
          {message && <div className="p-3 bg-green-50 border border-green-200 rounded text-green-700">{message}</div>}
          <button type="submit" disabled={loading} className="btn-accent w-full disabled:opacity-50">{loading ? 'Resetting...' : 'Reset Password'}</button>
        </form>
      )}
    </div>
  )
}

export default ForgotPassword



