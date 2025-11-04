import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    ;(async () => {
      try {
        const res = await authService.me()
        if (!ignore && res?.data?.user) setUser(res.data.user)
      } catch {}
      if (!ignore) setLoading(false)
    })()
    return () => { ignore = true }
  }, [])

  const login = async (phone, password) => {
    const res = await authService.login({ phone, password })
    setUser(res.data.user)
    return res
  }

  const logout = async () => {
    await authService.logout()
    setUser(null)
  }

  const value = { user, setUser, login, logout, loading }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)



