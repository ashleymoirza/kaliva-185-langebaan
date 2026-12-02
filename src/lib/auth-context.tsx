'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'

export type UserRole = 'GUEST' | 'HOST' | 'ADMIN'

export interface User {
  id: string
  email: string
  name: string | null
  role: UserRole
  phone?: string | null
}

interface AuthContextType {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>
  verifyOtp: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  refresh: () => Promise<void>
}

export interface RegisterData {
  name: string
  email: string
  password: string
  phone?: string
}

const AuthContext = createContext<AuthContextType | null>(null)

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem('kaliva_token')
  } catch {
    return null
  }
}

function decodeToken(token: string): User | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    return {
      id: payload.sub || payload.id,
      email: payload.email || '',
      name: payload.name || null,
      role: payload.role || 'GUEST',
    }
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = getStoredToken()
    if (stored) {
      const decoded = decodeToken(stored)
      if (decoded && decoded.id) {
        setToken(stored)
        setUser(decoded)
      } else {
        localStorage.removeItem('kaliva_token')
      }
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!data.success) return { success: false, error: data.error || 'Login failed' }

      localStorage.setItem('kaliva_token', data.token)
      setToken(data.token)
      setUser(decodeToken(data.token))
      return { success: true }
    } catch {
      return { success: false, error: 'Network error. Please try again.' }
    }
  }, [])

  const register = useCallback(async (data: RegisterData) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (!result.success) return { success: false, error: result.error || 'Registration failed' }
      return { success: true }
    } catch {
      return { success: false, error: 'Network error. Please try again.' }
    }
  }, [])

  const verifyOtp = useCallback(async (email: string, otp: string) => {
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      })
      const data = await res.json()
      if (!data.success) return { success: false, error: data.error || 'Verification failed' }

      localStorage.setItem('kaliva_token', data.token)
      setToken(data.token)
      setUser(decodeToken(data.token))
      return { success: true }
    } catch {
      return { success: false, error: 'Network error. Please try again.' }
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('kaliva_token')
    setToken(null)
    setUser(null)
  }, [])

  const refresh = useCallback(async () => {
    const stored = getStoredToken()
    if (!stored) {
      setUser(null)
      setToken(null)
      return
    }
    const decoded = decodeToken(stored)
    if (decoded && decoded.id) {
      setToken(stored)
      setUser(decoded)
    } else {
      localStorage.removeItem('kaliva_token')
      setUser(null)
      setToken(null)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, verifyOtp, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}