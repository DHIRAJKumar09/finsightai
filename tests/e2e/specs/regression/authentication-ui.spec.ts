import { test, expect, type Page, type APIRequestContext } from '@playwright/test'
import { randomUUID } from 'node:crypto'

const webURL =
  process.env.WEB_BASE_URL ?? 'http://127.0.0.1:5173'

function createTestData() {
  const id = randomUUID()

  return {
    fullName: 'UI Automation User',
    organizationName: `UI Organization ${id.slice(0, 8)}`,
    email: `ui-${id}@example.com`,
    password: randomUUID(),
  }
}

async function registerAccount(request: APIRequestContext) {

  const data = createTestData()

  const response = await request.post(
    `${webURL}/api/v1/auth/register`,
    { data }
  )

  expect(response.status()).toBe(201)

  return data
}

async function login(
  page: Page,
  email: string,
  password: string
) {

  await page.goto(`${webURL}/login`)

  await page.getByLabel('Email address').fill(email)

  await page.getByLabel('Password', {
    exact: true,
  }).fill(password)

  await page.getByRole('button', {
    name: 'Sign in',
    exact: true,
  }).click()
}

test.describe('Authentication UI Regression @auth-ui', () => {

  test('UI-AUTH-001: Register, login and verify organization dashboard',
    async ({ page }) => {

      const data = createTestData()

      await page.goto(`${webURL}/register`)

      await page.getByLabel('Full name').fill(data.fullName)

      await page.getByLabel('Organization name')
        .fill(data.organizationName)

      await page.getByLabel('Email address').fill(data.email)

      await page.getByLabel('Password', {
        exact: true,
      }).fill(data.password)

      await page.getByRole('button', {
        name: 'Create account',
        exact: true,
      }).click()

      await expect(page).toHaveURL(/\/login$/)

      await expect(
        page.getByText(
          'Your account and organization have been created.',
          { exact: false }
        )
      ).toBeVisible()

      await login(page, data.email, data.password)

      await expect(page).toHaveURL(/\/dashboard$/)

      await expect(
        page.getByRole('heading', {
          name: `Welcome, ${data.fullName}`,
        })
      ).toBeVisible()

      await expect(
        page.getByLabel('Active organization')
      ).toBeVisible()

      await expect(
        page.getByRole('heading', {
          name: data.organizationName,
          exact: true,
        })
      ).toBeVisible()

      await expect(page.getByText('OWNER', {
        exact: true,
      })).toBeVisible()

      await expect(page.getByText('INR', {
        exact: true,
      })).toBeVisible()

      await expect(page.getByText('20', {
        exact: true,
      })).toBeVisible()
  })

  test('UI-AUTH-002: Reject unauthenticated dashboard access',
    async ({ page }) => {

      await page.goto(`${webURL}/dashboard`)

      await expect(page).toHaveURL(/\/login$/)

      await expect(
        page.getByRole('heading', {
          name: 'Welcome back',
        })
      ).toBeVisible()
  })

  test('UI-AUTH-003: Reject invalid login credentials',
    async ({ page }) => {

      await login(
        page,
        `unknown-${randomUUID()}@example.com`,
        randomUUID()
      )

      await expect(page.getByRole('alert')).toHaveText(
        'Authentication failed or session expired.'
      )

      await expect(page).toHaveURL(/\/login$/)
  })

  test('UI-AUTH-004: Reject duplicate registration',
    async ({ page, request }) => {

      const data = await registerAccount(request)

      await page.goto(`${webURL}/register`)

      await page.getByLabel('Full name').fill(data.fullName)

      await page.getByLabel('Organization name')
        .fill(data.organizationName)

      await page.getByLabel('Email address').fill(data.email)

      await page.getByLabel('Password', {
        exact: true,
      }).fill(data.password)

      await page.getByRole('button', {
        name: 'Create account',
        exact: true,
      }).click()

      await expect(page.getByRole('alert')).toHaveText(
        'An account with this email already exists.'
      )

      await expect(page).toHaveURL(/\/register$/)
  })

  test('UI-AUTH-005: Logout and block protected route',
    async ({ page, request }) => {

      const data = await registerAccount(request)

      await login(page, data.email, data.password)

      await expect(page).toHaveURL(/\/dashboard$/)

      await page.getByRole('button', {
        name: 'Sign out',
      }).click()

      await expect(page).toHaveURL(/\/login$/)

      await page.goto(`${webURL}/dashboard`)

      await expect(page).toHaveURL(/\/login$/)
  })

  test('UI-AUTH-006: Browser refresh clears in-memory session',
    async ({ page, request }) => {

      const data = await registerAccount(request)

      await login(page, data.email, data.password)

      await expect(page).toHaveURL(/\/dashboard$/)

      await page.reload()

      await expect(page).toHaveURL(/\/login$/)
  })
})
