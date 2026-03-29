import { Link, Outlet } from 'react-router-dom'

export function Layout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__inner">
          <Link className="brand" to="/">
            <span className="brand__mark">f</span>
            <span className="brand__text">
              <span className="brand__title">FOCO Ranking</span>
              <span className="brand__subtitle">Sandbox de validación</span>
            </span>
          </Link>
          <div className="topbar__actions">
            <span className="topbar__badge">API test conectada</span>
            <a
              className="topbar__cta"
              href="https://mefin-test.reaccion.org.py/api/swagger-ui/"
              rel="noreferrer"
              target="_blank"
            >
              Ver API
            </a>
          </div>
        </div>
      </header>

      <main className="page">
        <Outlet />
        <footer className="footer">
          <p>
            Prototipo básico para validar ranking, ficha municipal, riesgo y contratos
            contra la API de test de <strong>ranking_foco</strong>.
          </p>
        </footer>
      </main>
    </div>
  )
}
