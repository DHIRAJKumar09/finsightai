import { useEffect, useState, type ReactNode } from 'react'

import { authApi, ApiError } from '../api/auth'

import type {
  OrganizationContext as OrganizationAccess
} from '../api/auth'

import { useAuth } from './AuthContext'
import { OrganizationContext } from './OrganizationContext'

interface OrganizationProviderProps {
  children: ReactNode
}

type ContextResult = {
  organizationId: string
  data: OrganizationAccess | null
  error: string
}

export function OrganizationProvider({
  children,
}: OrganizationProviderProps) {

  const { session } = useAuth()

  const organizations = session?.profile.organizations ?? []
  const token = session?.accessToken

  const [selectedId, setSelectedId] = useState('')
  const [result, setResult] = useState<ContextResult | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  const activeOrganizationId =
    organizations.some(org => org.organizationId === selectedId)
      ? selectedId
      : organizations[0]?.organizationId ?? ''

  useEffect(() => {

    if (!token || !activeOrganizationId) return

    let cancelled = false

    authApi
      .getOrganizationContext(activeOrganizationId, token)
      .then(data => {

        if (cancelled) return

        setResult({
          organizationId: activeOrganizationId,
          data,
          error: '',
        })
      })
      .catch(error => {

        if (cancelled) return

        setResult({
          organizationId: activeOrganizationId,
          data: null,
          error: error instanceof ApiError
            ? error.message
            : 'Unable to load organization.',
        })
      })

    return () => {
      cancelled = true
    }

  }, [activeOrganizationId, token, retryCount])

  const currentResult =
    result?.organizationId === activeOrganizationId
      ? result
      : null

  const activeOrganization = currentResult?.data ?? null

  const loading =
    Boolean(activeOrganizationId && token) &&
    currentResult === null

  function selectOrganization(organizationId: string) {

    if (!organizations.some(
      org => org.organizationId === organizationId
    )) {
      return
    }

    if (organizationId === activeOrganizationId) {
      return
    }

    setResult(null)
    setSelectedId(organizationId)
  }

  function hasPermission(permission: string) {
    return activeOrganization?.permissions.includes(permission) ?? false
  }

  function retry() {
    setResult(null)
    setRetryCount(current => current + 1)
  }

  return (
    <OrganizationContext.Provider
      value={{
        organizations,
        activeOrganizationId,
        activeOrganization,
        loading,
        error: currentResult?.error ?? '',
        selectOrganization,
        hasPermission,
        retry,
      }}
    >
      {children}
    </OrganizationContext.Provider>
  )
}
