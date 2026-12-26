const API_BASE = '/api/v1'

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
  organizationName: string
}

export interface RegisterResponse {
  userId: string
  organizationId: string
  fullName: string
  email: string
  organizationName: string
  role: string
  status: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
}

export interface Organization {
  organizationId: string
  organizationName: string
  currency: string
  role: string
}

export interface UserProfile {
  userId: string
  fullName: string
  email: string
  organizations: Organization[]
}

export interface OrganizationContext extends Organization {
  permissions: string[]
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {

  const headers = new Headers(options.headers)

  headers.set('Accept', 'application/json')

  if (options.body) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'omit'
  })

  if (!response.ok) {
    const messages: Record<number, string> = {
      400: 'Please check the information you entered.',
      401: 'Authentication failed or session expired.',
      403: 'You do not have permission to access this resource.',
      409: 'An account with this email already exists.',
      429: 'Too many requests. Please try again later.'
    }

    throw new ApiError(
      response.status,
      messages[response.status] ?? 'Something went wrong. Please try again.'
    )
  }

  return response.json() as Promise<T>
}

export const authApi = {

  register: (data: RegisterRequest) =>
    request<RegisterResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  login: (data: LoginRequest) =>
    request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  getProfile: (token: string) =>
    request<UserProfile>('/auth/me', {
      method: 'GET'
    }, token),

  getOrganizationContext: (organizationId: string, token: string) =>
    request<OrganizationContext>(
      `/organizations/${encodeURIComponent(organizationId)}/context`,
      { method: 'GET' },
      token
    )
}
