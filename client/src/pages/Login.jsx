import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const Login = () => {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      // Pass credentials as an object
      await login({ email, password })
      navigate('/hospital/dashboard')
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
          <label htmlFor="email" className="block text-gray-700 font-semibold mb-2">
            Email
          </label>
          <input 
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            className="input-field w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#00C2A8] focus:border-transparent" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="Enter your email" 
            required 
            aria-required="true"
            aria-describedby="email-description"
          />
          <p id="email-description" className="sr-only">Enter your email address</p>
        </div>
        <div>
          <label htmlFor="password" className="block text-gray-700 font-semibold mb-2">
            Password
          </label>
          <input 
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            className="input-field w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#00C2A8] focus:border-transparent" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="Enter your password" 
            required 
            aria-required="true"
            aria-describedby="password-description"
          />
          <p id="password-description" className="sr-only">Enter your password</p>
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



