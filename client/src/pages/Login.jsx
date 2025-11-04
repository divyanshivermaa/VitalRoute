import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Login = () => {
  const { login } = useAuth()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(phone, password)
      navigate('/profile')
    } catch (e) {
      setError(e?.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-primary mb-6">Log In</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-gray-700 font-semibold mb-2">Phone Number</label>
          <input className="input-field" value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="Enter your phone" required />
        </div>
        <div>
          <label className="block text-gray-700 font-semibold mb-2">Password</label>
          <input type="password" className="input-field" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Enter your password" required />
        </div>
        {error && <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700">{error}</div>}
        <button type="submit" disabled={loading} className="btn-accent w-full disabled:opacity-50">{loading ? 'Logging in...' : 'Log In'}</button>
      </form>
      <div className="flex items-center justify-between mt-4 text-sm">
        <Link to="/forgot-password" className="text-accent hover:underline">Forgot Password?</Link>
        <Link to="/signup" className="text-accent hover:underline">Don't have an account? Sign Up</Link>
      </div>
    </div>
  )
}

export default Login



