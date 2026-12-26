import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import './AuthPage.css'

type AuthPageProps = {
  mode: 'login' | 'register'
}

export default function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === 'register'
  const [showPassword, setShowPassword] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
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

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div className="auth-field">
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  name="fullName"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  required
                />
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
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

            <button
              className="button button-primary auth-submit"
              type="submit"
            >
              {isRegister ? 'Create account' : 'Sign in'}
            </button>

            {submitted && (
              <p className="auth-notice" role="status">
                Authentication is not connected yet.
                No information has been sent to a server.
              </p>
            )}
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
