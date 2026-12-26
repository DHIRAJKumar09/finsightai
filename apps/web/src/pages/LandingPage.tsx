import { Link } from 'react-router-dom'
import '../App.css'

const features = [
  {
    title: 'Transaction management',
    description: 'Monitor business income and expenses in one place.',
  },
  {
    title: 'Invoices and payments',
    description: 'Organize invoices and track outstanding balances.',
  },
  {
    title: 'Financial intelligence',
    description: 'Turn business financial data into useful insights.',
  },
]

const monthlyRevenue = [42, 65, 51, 78, 67, 92]

function LandingPage() {
  return (
    <div className="site">
      <header className="site-header">
        <nav className="nav container" aria-label="Main navigation">
          <a className="brand" href="#home">
            <span className="brand-mark">F</span>
            FinSight <span>AI</span>
          </a>

          <div className="nav-links">
            <a href="#features">Features</a>
            <a href="#overview">Overview</a>
          </div>

          <div className="auth-nav-actions">
  <Link className="button button-secondary" to="/login">
    Sign in
  </Link>
  <Link className="button button-primary" to="/register">
    Get started
  </Link>
</div>
        </nav>
      </header>

      <main id="home">
        <section className="hero container">
          <div className="hero-content">
            <span className="eyebrow">FINANCIAL MANAGEMENT FOR SMEs</span>

            <h1>
              Better financial decisions.
              <span> Smarter business growth.</span>
            </h1>

            <p>
              Manage your transactions, invoices, expenses and financial
              insights with one connected platform built for businesses.
            </p>

            <div className="hero-actions">
              <Link className="button button-primary" to="/register">
  Get started
</Link>
              <a className="button button-secondary" href="#features">
                Discover features
              </a>
            </div>
          </div>

          <div className="dashboard-preview" id="overview">
            <div className="preview-header">
              <div>
                <h2>Financial overview</h2>
                <p>Illustrative business dashboard</p>
              </div>
              <span className="demo-label">Sample data</span>
            </div>

            <div className="metric-grid">
              <div className="metric">
                <p>Total revenue</p>
                <strong>&#8377;8,42,500</strong>
              </div>

              <div className="metric">
                <p>Total expenses</p>
                <strong>&#8377;3,21,400</strong>
              </div>

              <div className="metric">
                <p>Net balance</p>
                <strong className="positive">&#8377;5,21,100</strong>
              </div>
            </div>

            <div className="chart-card">
              <h3>Revenue overview</h3>
              <p>Illustrative monthly revenue trend</p>

              <div className="chart" aria-hidden="true">
                {monthlyRevenue.map((value, index) => (
                  <div className="chart-column" key={index}>
                    <div
                      className="chart-bar"
                      style={{ height: `${value}%` }}
                    />
                    <span>
                      {['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][index]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="container">
            <div className="section-heading">
              <h2>Everything your business finances need</h2>
              <p>Explore the planned capabilities of FinSight AI.</p>
            </div>

            <div className="feature-grid">
              {features.map((feature) => (
                <article className="feature-card" key={feature.title}>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-content">
          <strong>FinSight AI</strong>
          <p>Financial management platform</p>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage


