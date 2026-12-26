import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { authApi, ApiError } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import './AuthPage.css'

type AuthPageProps = {
  mode: 'login' | 'register'
}

export default function AuthPage({ mode }: AuthPageProps) {

  const isRegister = mode === 'register'

  const { login, isAuthenticated } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const registrationCompleted =
    !isRegister && location.state?.registered === true

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {

    event.preventDefault()

    if (submitting) return

    const formData = new FormData(event.currentTarget)

    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')

    setSubmitting(true)
    setErrorMessage('')

    try {

      if (isRegister) {

        await authApi.register({
          fullName: String(formData.get('fullName') ?? '').trim(),
          organizationName: String(formData.get('organizationName') ?? '').trim(),
          email,
          password,
        })

        navigate('/login', {
          replace: true,
          state: {
            registered: true,
            email,
          },
        })

      } else {

        await login({ email, password })

        navigate('/dashboard', { replace: true })

      }

    } catch (error) {

      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Unable to complete your request. Please try again.'
      )

    } finally {

      setSubmitting(false)

    }
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <main className="auth-layout">

      <section className="auth-brand-panel">

        <Link className="brand" to="/">
          <span className="brand-mark">F</span>
          FinSight <span>AI</span>
        </Link>

        <div className="auth-brand-copy">

          <h1>
            Financial clarity.
            <span> Intelligent growth.</span>
          </h1>

          <p>
            One connected platform for your business finances,
            financial insights and smarter decisions.
          </p>

        </div>

        <Link className="auth-back" to="/">
          Back to homepage
        </Link>

      </section>

      <section className="auth-form-panel">

        <div className="auth-card">

          <h2>
            {isRegister ? 'Create your account' : 'Welcome back'}
          </h2>

          <p className="auth-subtitle">
            {isRegister
              ? 'Get started with FinSight AI.'
              : 'Sign in to your FinSight AI account.'}
          </p>

          {registrationCompleted && (
            <p className="auth-notice" role="status">
              Your account and organization have been created.
              Please sign in to continue.
            </p>
          )}

          <form onSubmit={handleSubmit}>

            {isRegister && (
              <>
                <div className="auth-field">

                  <label htmlFor="fullName">Full name</label>

                  <input
                    id="fullName"
                    name="fullName"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    maxLength={150}
                    required
                  />

                </div>

                <div className="auth-field">

                  <label htmlFor="organizationName">
                    Organization name
                  </label>

                  <input
                    id="organizationName"
                    name="organizationName"
                    autoComplete="organization"
                    placeholder="Enter your business name"
                    maxLength={255}
                    required
                  />

                </div>
              </>
            )}

            <div className="auth-field">

              <label htmlFor="email">Email address</label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                defaultValue={
                  registrationCompleted &&
                  typeof location.state?.email === 'string'
                    ? location.state.email
                    : ''
                }
                maxLength={255}
                required
              />

            </div>

            <div className="auth-field">

              <label htmlFor="password">Password</label>

              <div className="password-field">

                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    isRegister ? 'new-password' : 'current-password'
                  }
                  placeholder="Enter your password"
                  minLength={isRegister ? 12 : undefined}
                  maxLength={128}
                  required
                />

                <button
                  type="button"
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>

              </div>

              {isRegister && (
                <small>Use at least 12 characters.</small>
              )}

            </div>

            {errorMessage && (
              <p className="auth-error" role="alert">
                {errorMessage}
              </p>
            )}

            <button
              className="button button-primary auth-submit"
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? isRegister ? 'Creating account...' : 'Signing in...'
                : isRegister ? 'Create account' : 'Sign in'}
            </button>

          </form>

          <p className="auth-switch">

            {isRegister
              ? 'Already have an account?'
              : 'New to FinSight AI?'}

            <Link to={isRegister ? '/login' : '/register'}>
              {isRegister ? ' Sign in' : ' Create account'}
            </Link>

          </p>

        </div>

      </section>

    </main>
  )
}
