import { createContext, useContext } from 'react'
import type {
  Organization,
  OrganizationContext as OrganizationAccess
} from '../api/auth'

export interface OrganizationContextValue {
  organizations: Organization[]
  activeOrganizationId: string
  activeOrganization: OrganizationAccess | null
  loading: boolean
  error: string
  selectOrganization: (organizationId: string) => void
  hasPermission: (permission: string) => boolean
  retry: () => void
}

export const OrganizationContext =
  createContext<OrganizationContextValue | null>(null)

export function useOrganization() {

  const context = useContext(OrganizationContext)

  if (!context) {
    throw new Error(
      'useOrganization must be used within OrganizationProvider'
    )
  }

  return context
}
