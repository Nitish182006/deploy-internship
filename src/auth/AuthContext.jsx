import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  clearDemoUser,
  demoLogin,
  findRegisteredDemoUser,
  getDemoUser,
  isJsonResponse,
  registerDemoUser,
} from '../utils/demoApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    fetch('/api/auth/me', { credentials: 'include' })
      .then(async (response) => {
        if (!isJsonResponse(response)) return getDemoUser()
        if (!response.ok) return null
        const data = await response.json()
        return data.user
      })
      .then((nextUser) => {
        if (active) setUser(nextUser)
      })
      .catch(() => {
        if (active) setUser(getDemoUser())
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function login(email, password) {
    let response
    try {
      response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
    } catch {
      const demoUser = demoLogin(email, password)
      setUser(demoUser)
      return demoUser
    }

    if (!isJsonResponse(response)) {
      const demoUser = demoLogin(email, password)
      setUser(demoUser)
      return demoUser
    }

    const data = await response.json()
    if (!response.ok) {
      const localUser = findRegisteredDemoUser(email, password)
      if (localUser) {
        setUser(localUser)
        return localUser
      }
      throw new Error(data.error || 'Unable to sign in.')
    }
    clearDemoUser()
    setUser(data.user)
    return data.user
  }

  async function register(name, email, password) {
    let response
    try {
      response = await fetch('/api/auth/register', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
    } catch {
      const newUser = registerDemoUser({ name, email, password })
      setUser(newUser)
      return newUser
    }

    if (response.status === 404 || !isJsonResponse(response)) {
      const newUser = registerDemoUser({ name, email, password })
      setUser(newUser)
      return newUser
    }

    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Unable to create account.')
    clearDemoUser()
    setUser(data.user)
    return data.user
  }

  async function logout() {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })
    } catch {
      // Ignore network errors when running in static demo mode.
    }
    clearDemoUser()
    setUser(null)
  }

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
