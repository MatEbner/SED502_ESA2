import type { JSX } from 'react'
import { useState } from 'react'
import FehlerAnzeige from '../komponenten/FehlerAnzeige'
import LadeAnzeige from '../komponenten/LadeAnzeige'
import OrtKarte from '../komponenten/OrtKarte'
import SuchFeld from '../komponenten/SuchFeld'
import useGeocoding from '../hooks/useGeocoding'
import type { Ort } from '../typen'

function StartSeite(): JSX.Element {
  const [gesendeterSuchbegriff, setGesendeterSuchbegriff] =
    useState<string>('')
  const [suchanfrageNummer, setSuchanfrageNummer] = useState<number>(0)
  const { orte, status, fehler } = useGeocoding(
    gesendeterSuchbegriff,
    suchanfrageNummer,
  )

  function sendeSuche(bereinigterSuchbegriff: string): void {
    setGesendeterSuchbegriff(bereinigterSuchbegriff)
    setSuchanfrageNummer(
      (vorherigeNummer: number): number => vorherigeNummer + 1,
    )
  }

  return (
    <section className="seitenkarte">
      <p className="seitenkarte__augenbraue">Fotografie trifft Wetter</p>
      <h1>Plane dein nächstes Fotomotiv</h1>
      <p className="seitenkarte__beschreibung">
        Der Fotowetter-Planer hilft dir, passende Orte und Zeitfenster für deine
        Aufnahmen zu finden.
      </p>
      <SuchFeld onSucheAbsenden={sendeSuche} />

      {status === 'loading' && (
        <LadeAnzeige nachricht="Orte werden gesucht ..." />
      )}
      {status === 'error' && fehler !== null && (
        <FehlerAnzeige nachricht={fehler} />
      )}
      {status === 'success' && (
        <p className="statushinweis" role="status">
          {orte.length === 0
            ? 'Keine Orte gefunden. Versuche einen anderen Suchbegriff.'
            : orte.length === 1
              ? '1 Ort gefunden.'
              : `${orte.length} Orte gefunden.`}
        </p>
      )}
      {orte.length > 0 && (
        <ul
          className="ortliste ortliste--suchergebnisse"
          aria-label="Suchergebnisse"
        >
          {orte.map((ort: Ort): JSX.Element => (
            <li key={ort.id}>
              <OrtKarte ort={ort} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default StartSeite
