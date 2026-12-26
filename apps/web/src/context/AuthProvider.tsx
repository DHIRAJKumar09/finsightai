import { useEffect, useRef, useState, type ReactNode } from 'react'
import { authApi, type LoginRequest } from '../api/auth'
import { AuthContext, type AuthSession } from './AuthContext'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {

  const [session, setSession] = useState<AuthSession | null>(null)

  const attemptRef = useRef(0)

  async function login(credentials: LoginRequest) {

    const attempt = ++attemptRef.current
    const startedAt = Date.now()

    const result = await authApi.login(credentials)

    if (
      !result.accessToken ||
      result.tokenType !== 'Bearer' ||
      !Number.isFinite(result.expiresIn) ||
      result.expiresIn <= 0
    ) {
      throw new Error('Invalid authentication response')
    }

    const profile = await authApi.getProfile(result.accessToken)

    const expiresAt = startedAt + result.expiresIn * 1000

    if (Date.now() >= expiresAt || attempt !== attemptRef.current) {
      throw new Error('Authentication session unavailable')
    }

    setSession({
      accessToken: result.accessToken,
      expiresAt,
      profile,
    })

    return profile
  }

  function logout() {
    attemptRef.current++
    setSession(null)
  }

  useEffect(() => {

    if (!session) {
      return
    }

    const remainingTime = Math.max(
      0,
      session.expiresAt - Date.now()
    )

    const timer = window.setTimeout(() => {
      setSession(current =>
        current === session ? null : current
      )
    }, remainingTime)

    return () => window.clearTimeout(timer)

  }, [session])

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated:
          session !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
