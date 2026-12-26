import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useOrganization } from '../context/OrganizationContext'
import './DashboardPage.css'

export default function DashboardPage() {

  const { session, isAuthenticated, logout } = useAuth()

  const {
    organizations,
    activeOrganizationId,
    activeOrganization,
    selectOrganization,
    loading,
    error,
    retry,
  } = useOrganization()

  const navigate = useNavigate()

  if (!isAuthenticated || !session) {
    return <Navigate to="/login" replace />
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="workspace">

      <header className="workspace-header">

        <div className="workspace-brand">
          <span>F</span>
          FinSight AI
        </div>

        <button
          className="workspace-logout"
          onClick={handleLogout}
        >
          Sign out
        </button>

      </header>

      <section className="workspace-content">

        <h1>Welcome, {session.profile.fullName}</h1>

        <p className="workspace-email">
          {session.profile.email}
        </p>

        {organizations.length === 0 ? (

          <section className="workspace-organizations">
            <h2>No active organizations</h2>
            <p>Contact your organization administrator.</p>
          </section>

        ) : (

          <section className="workspace-organizations">

            <h2>Organization workspace</h2>

            <div className="workspace-card">

              <label htmlFor="organization-switcher">
                Active organization
              </label>

              <select
                id="organization-switcher"
                className="workspace-select"
                value={activeOrganizationId}
                onChange={event =>
                  selectOrganization(event.target.value)
                }
              >
                {organizations.map(organization => (
                  <option
                    key={organization.organizationId}
                    value={organization.organizationId}
                  >
                    {organization.organizationName}
                  </option>
                ))}
              </select>

            </div>

            {loading && (
              <p role="status">Loading organization...</p>
            )}

            {error && (
              <div className="workspace-card" role="alert">
                <p>{error}</p>
                <button
                  className="workspace-logout"
                  onClick={retry}
                >
                  Retry
                </button>
              </div>
            )}

            {activeOrganization && (
              <>

                <h2 className="workspace-section-title">
                  {activeOrganization.organizationName}
                </h2>

                <div className="workspace-grid">

                  <article className="workspace-card">
                    <p className="workspace-stat-label">Your role</p>
                    <strong className="workspace-stat-value">
                      {activeOrganization.role}
                    </strong>
                  </article>

                  <article className="workspace-card">
                    <p className="workspace-stat-label">Currency</p>
                    <strong className="workspace-stat-value">
                      {activeOrganization.currency}
                    </strong>
                  </article>

                  <article className="workspace-card">
                    <p className="workspace-stat-label">Permissions</p>
                    <strong className="workspace-stat-value">
                      {activeOrganization.permissions.length}
                    </strong>
                  </article>

                </div>

                <details className="workspace-card workspace-permissions">

                  <summary>View assigned permissions</summary>

                  <ul>
                    {activeOrganization.permissions.map(permission => (
                      <li key={permission}>{permission}</li>
                    ))}
                  </ul>

                </details>

              </>
            )}

          </section>

        )}

      </section>

    </main>
  )
}
