import { createContext, useContext } from 'react'
import type { LoginRequest, UserProfile } from '../api/auth'

export interface AuthSession {
  accessToken: string
  expiresAt: number
  profile: UserProfile
}

export interface AuthContextValue {
  session: AuthSession | null
  isAuthenticated: boolean
  login: (credentials: LoginRequest) => Promise<UserProfile>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
