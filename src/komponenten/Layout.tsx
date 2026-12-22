import type { JSX } from 'react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'

function heutigesDatum(): string {
  const heute = new Date()
  const jahr = heute.getFullYear()
  const monat = String(heute.getMonth() + 1).padStart(2, '0')
  const tag = String(heute.getDate()).padStart(2, '0')

  return `${jahr}-${monat}-${tag}`
}

function ermittleOrtId(pfadname: string): number | null {
  const treffer = pfadname.match(/^\/(?:ort|briefing)\/(\d+)$/)
  const idText = treffer?.[1]

  if (idText === undefined) {
    return null
  }

  const id = Number(idText)
  return Number.isInteger(id) && id >= 1 ? id : null
}

function Layout(): JSX.Element {
  const ortIdAusRoute = ermittleOrtId(useLocation().pathname)
  const [ausgewaehlteOrtId, setAusgewaehlteOrtId] = useState<number | null>(
    null,
  )

  useEffect((): void => {
    if (ortIdAusRoute !== null) {
      setAusgewaehlteOrtId(ortIdAusRoute)
    }
  }, [ortIdAusRoute])

  const aktuelleOrtId = ortIdAusRoute ?? ausgewaehlteOrtId
  const heute = heutigesDatum()
  const ortZiel =
    aktuelleOrtId === null ? '/ort' : `/ort/${aktuelleOrtId}`
  const briefingZiel =
    aktuelleOrtId === null
      ? '/briefing'
      : `/briefing/${aktuelleOrtId}?datum=${heute}&motiv=Landschaft`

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
            <NavLink className="navigation__link" to={ortZiel}>
              Ort
            </NavLink>
            <NavLink className="navigation__link" to={briefingZiel}>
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
        <div className="seitenfuss__innen">
          <p>
            Gute Bedingungen für dein nächstes Fotomotiv. Wetter- und Ortsdaten:{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
            >
              Open-Meteo
            </a>
            .
          </p>
        </div>
      </footer>
    </>
  )
}

export default Layout
