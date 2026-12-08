import type { JSX } from 'react'
import { useState } from 'react'
import { Link } from 'react-router'
import useGespeicherteSpots from '../hooks/useGespeicherteSpots'
import type { Ort } from '../typen'

function formatiereOrtsangabe(ort: Ort): string {
  return ort.region ? `${ort.region}, ${ort.land}` : ort.land
}

function SpotsSeite(): JSX.Element {
  const [statusMeldung, setStatusMeldung] = useState<string>('')
  const { spots, entferneSpot } = useGespeicherteSpots()

  function entferneSpotMitMeldung(spot: Ort): void {
    entferneSpot(spot.id)
    setStatusMeldung(`${spot.name} aus gemerkten Spots entfernt.`)
  }

  return (
    <section className="seitenkarte">
      <p className="seitenkarte__augenbraue">Deine Favoriten</p>
      <h1>Gemerkte Spots</h1>
      <p className="seitenkarte__beschreibung">
        Hier findest du alle Orte, die du für deine nächsten Fotoplanungen
        gespeichert hast.
      </p>
      {statusMeldung !== '' && (
        <p className="statushinweis" role="status">
          {statusMeldung}
        </p>
      )}

      {spots.length === 0 ? (
        <div className="spotsleer">
          <p className="statushinweis">
            Du hast noch keine Fotospots gespeichert.
          </p>
          <div className="briefingausgabe__aktionen">
            <Link className="briefingaktion" to="/">
              Ort suchen
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p className="spotsanzahl">
            {spots.length === 1
              ? '1 Spot gespeichert'
              : `${spots.length} Spots gespeichert`}
          </p>
          <ul
            className="ortliste ortliste--spots"
            aria-label="Gespeicherte Fotospots"
          >
            {spots.map((spot: Ort): JSX.Element => (
              <li key={spot.id}>
                <article className="spotkarte">
                  <div>
                    <h2 className="ortkarte__titel">
                      <Link className="ortkarte__link" to={`/ort/${spot.id}`}>
                        {spot.name}
                      </Link>
                    </h2>
                    <p className="ortkarte__details">
                      {formatiereOrtsangabe(spot)}
                    </p>
                  </div>
                  <div className="spotkarte__aktionen">
                    <Link className="sekundaeraktion" to={`/ort/${spot.id}`}>
                      Wetter öffnen
                    </Link>
                    <button
                      className="entfernenaktion"
                      type="button"
                      aria-label={`${spot.name} aus gemerkten Spots entfernen`}
                      onClick={(): void => entferneSpotMitMeldung(spot)}
                    >
                      Entfernen
                    </button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

export default SpotsSeite
