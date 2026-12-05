import type { JSX } from 'react'
import { Link, NavLink, Outlet } from 'react-router'

function heutigesDatum(): string {
  const heute = new Date()
  const jahr = heute.getFullYear()
  const monat = String(heute.getMonth() + 1).padStart(2, '0')
  const tag = String(heute.getDate()).padStart(2, '0')

  return `${jahr}-${monat}-${tag}`
}

function Layout(): JSX.Element {
  const heute = heutigesDatum()

  return (
    <>
      <header className="seitenkopf">
        <div className="seitenkopf__innen">
          <Link className="marke" to="/">
            Fotowetter-Planer
          </Link>
          <nav className="navigation" aria-label="Hauptnavigation">
            <NavLink className="navigation__link" to="/">
              Start
            </NavLink>
            <NavLink className="navigation__link" to="/ort/2761369">
              Ort
            </NavLink>
            <NavLink
              className="navigation__link"
              to={`/briefing/2761369?datum=${heute}&motiv=Landschaft`}
            >
              Briefing
            </NavLink>
            <NavLink className="navigation__link" to="/spots">
              Spots
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="seiteninhalt">
        <Outlet />
      </main>
      <footer className="seitenfuss">
        <p>
          Gute Bedingungen für dein nächstes Fotomotiv. Wetter- und Ortsdaten:{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo
          </a>
          .
        </p>
      </footer>
    </>
  )
}

export default Layout
