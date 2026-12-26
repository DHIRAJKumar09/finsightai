import { test, expect, type APIRequestContext } from '@playwright/test'
import { randomUUID } from 'node:crypto'

const baseURL =
  process.env.CORE_API_URL ?? 'http://127.0.0.1:8080'

type TestAccount = {
  email: string
  password: string
  userId: string
  organizationId: string
  token: string
}

async function createAccount(
  request: APIRequestContext,
  label: string
): Promise<TestAccount> {

  const email = `automation-${randomUUID()}@example.com`
  const password = randomUUID()

  const registration = await request.post(
    `${baseURL}/api/v1/auth/register`,
    {
      data: {
        fullName: `Automation User ${label}`,
        email,
        password,
        organizationName: `Automation Organization ${label}`
      }
    }
  )

  expect(registration.status()).toBe(201)

  const registered = await registration.json()

  expect(registered.role).toBe('OWNER')

  const login = await request.post(
    `${baseURL}/api/v1/auth/login`,
    {
      data: { email, password }
    }
  )

  expect(login.status()).toBe(200)

  const result = await login.json()

  expect(result.tokenType).toBe('Bearer')
  expect(Boolean(result.accessToken)).toBe(true)

  return {
    email,
    password,
    userId: registered.userId,
    organizationId: registered.organizationId,
    token: result.accessToken
  }
}

function authHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`
  }
}

test.describe('Authentication and Organization Authorization @auth', () => {

  test.describe.configure({ mode: 'default' })

  let accountA: TestAccount
  let accountB: TestAccount

  test.beforeAll(async ({ request }) => {
    accountA = await createAccount(request, 'A')
    accountB = await createAccount(request, 'B')
  })

  test('AUTH-001: Authenticated user profile', async ({ request }) => {

    const response = await request.get(
      `${baseURL}/api/v1/auth/me`,
      { headers: authHeaders(accountA.token) }
    )

    expect(response.status()).toBe(200)

    const profile = await response.json()

    expect(profile.userId).toBe(accountA.userId)
    expect(profile.email).toBe(accountA.email)

    expect(profile.organizations).toHaveLength(1)

    expect(profile.organizations[0].organizationId)
      .toBe(accountA.organizationId)

    expect(profile.organizations[0].role).toBe('OWNER')

    expect(profile).not.toHaveProperty('passwordHash')
  })

  test('AUTH-002: Reject invalid password', async ({ request }) => {

    const response = await request.post(
      `${baseURL}/api/v1/auth/login`,
      {
        data: {
          email: accountA.email,
          password: randomUUID()
        }
      }
    )

    expect(response.status()).toBe(401)
  })

  test('AUTH-003: Reject duplicate registration', async ({ request }) => {

    const response = await request.post(
      `${baseURL}/api/v1/auth/register`,
      {
        data: {
          fullName: 'Duplicate User',
          email: accountA.email,
          password: randomUUID(),
          organizationName: 'Duplicate Organization'
        }
      }
    )

    expect(response.status()).toBe(409)
  })

  test('RBAC-001: Owner A accesses own organization', async ({ request }) => {

    const response = await request.get(
      `${baseURL}/api/v1/organizations/${accountA.organizationId}/context`,
      { headers: authHeaders(accountA.token) }
    )

    expect(response.status()).toBe(200)

    const context = await response.json()

    expect(context.organizationId).toBe(accountA.organizationId)
    expect(context.role).toBe('OWNER')
    expect(context.permissions).toHaveLength(20)
  })

  test('RBAC-002: Owner A cannot access Organization B', async ({ request }) => {

    const response = await request.get(
      `${baseURL}/api/v1/organizations/${accountB.organizationId}/context`,
      { headers: authHeaders(accountA.token) }
    )

    expect(response.status()).toBe(403)
  })

  test('RBAC-003: Owner B accesses own organization', async ({ request }) => {

    const response = await request.get(
      `${baseURL}/api/v1/organizations/${accountB.organizationId}/context`,
      { headers: authHeaders(accountB.token) }
    )

    expect(response.status()).toBe(200)

    const context = await response.json()

    expect(context.organizationId).toBe(accountB.organizationId)
    expect(context.role).toBe('OWNER')
  })

  test('RBAC-004: Owner B cannot access Organization A', async ({ request }) => {

    const response = await request.get(
      `${baseURL}/api/v1/organizations/${accountA.organizationId}/context`,
      { headers: authHeaders(accountB.token) }
    )

    expect(response.status()).toBe(403)
  })

  test('RBAC-005: Reject request without JWT', async ({ request }) => {

    const response = await request.get(
      `${baseURL}/api/v1/organizations/${accountA.organizationId}/context`
    )

    expect(response.status()).toBe(401)
  })

  test('RBAC-006: Reject invalid JWT', async ({ request }) => {

    const response = await request.get(
      `${baseURL}/api/v1/organizations/${accountA.organizationId}/context`,
      { headers: authHeaders('invalid-token') }
    )

    expect(response.status()).toBe(401)
  })

  test('RBAC-007: Reject nonexistent organization', async ({ request }) => {

    const response = await request.get(
      `${baseURL}/api/v1/organizations/${randomUUID()}/context`,
      { headers: authHeaders(accountA.token) }
    )

    expect(response.status()).toBe(403)
  })
})
