'use client'

import { createContext, useContext, useState } from 'react'

import type { User } from '@/lib/schemas/auth.schema'

import { storeToken } from '@/services/tokenStore'

//--------- Types ---------//

interface AuthContextType {
  token: string | null
  user: User | null
  setAuth: (token: string, user: User) => void
  clearAuth: () => void
}

//--------- Context ---------//

const AuthContext = createContext<AuthContextType | undefined>(undefined)

//--------- Provider ---------//

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)

  function setAuth(newToken: string, newUser: User) {
    storeToken(newToken)
    setToken(newToken)
    setUser(newUser)
  }

  function clearAuth() {
    storeToken(null)
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, setAuth, clearAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

//--------- Hook ---------//

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
