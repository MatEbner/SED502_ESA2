import type { JSX } from 'react'
import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import BriefingAusgabe from '../komponenten/BriefingAusgabe'
import FehlerAnzeige from '../komponenten/FehlerAnzeige'
import LadeAnzeige from '../komponenten/LadeAnzeige'
import useAIStream from '../hooks/useAIStream'
import useOrt from '../hooks/useOrt'
import useWetter from '../hooks/useWetter'
import type { BewerteteStunde, Motiv, WetterStunde } from '../typen'
import baueBriefingDaten, { baueBriefingPrompt } from '../utils/briefing'
import { berechneFotoScore, istImTageslicht } from '../utils/fotoScore'

const gueltigeMotive: Motiv[] = [
  'Landschaft',
  'Architektur',
  'Portrait',
  'Stadt',
]

function istGueltigesMotiv(wert: string): wert is Motiv {
  return gueltigeMotive.some((motiv: Motiv): boolean => motiv === wert)
}

function istGueltigesDatum(wert: string): boolean {
  const treffer = wert.match(/^(\d{4})-(\d{2})-(\d{2})$/)

  if (treffer === null) {
    return false
  }

  const monat = Number(treffer[2])
  const tag = Number(treffer[3])

  return monat >= 1 && monat <= 12 && tag >= 1 && tag <= 31
}

function formatiereDatum(datum: string): string {
  const [jahr, monat, tag] = datum.split('-')
  return `${tag}.${monat}.${jahr}`
}

function formatiereUhrzeit(zeit: string): string {
  return zeit.slice(11, 16)
}

function BriefingSeite(): JSX.Element {
  const { id: ortId } = useParams<{ id: string }>()
  const id = Number(ortId)
  const hatGueltigeId = Number.isInteger(id) && id >= 1
  const [suchparameter] = useSearchParams()
  const datumParam = suchparameter.get('datum') ?? ''
  const motivParam = suchparameter.get('motiv') ?? ''

  const datumGueltig = istGueltigesDatum(datumParam)
  const motiv: Motiv | null = istGueltigesMotiv(motivParam) ? motivParam : null
  const parameterGueltig = datumGueltig && motiv !== null

  const { ort, status: ortStatus, fehler: ortFehler } = useOrt(id)
  const {
    stunden,
    sonnenzeiten,
    status: wetterStatus,
    fehler: wetterFehler,
  } = useWetter(parameterGueltig ? ort : null, datumParam)

  const {
    text,
    status: kiStatus,
    fehler: kiFehler,
    starteStream,
    abbrechen,
    zuruecksetzen,
  } = useAIStream()

  const bewerteteStunden: BewerteteStunde[] =
    sonnenzeiten === null || motiv === null
      ? []
      : stunden
          .filter((stunde: WetterStunde): boolean =>
            istImTageslicht(stunde.zeit, sonnenzeiten),
          )
          .map(
            (stunde: WetterStunde): BewerteteStunde => ({
              ...stunde,
              score: berechneFotoScore(stunde, motiv, sonnenzeiten),
            }),
          )

  const prompt: string | null =
    ort !== null &&
    sonnenzeiten !== null &&
    motiv !== null &&
    bewerteteStunden.length > 0
      ? baueBriefingPrompt(
          baueBriefingDaten(
            ort,
            datumParam,
            motiv,
            bewerteteStunden,
            sonnenzeiten,
          ),
        )
      : null

  useEffect((): (() => void) | void => {
    if (prompt === null) {
      zuruecksetzen()
      return
    }

    void starteStream(prompt)

    return (): void => {
      abbrechen()
    }
  }, [prompt, starteStream, abbrechen, zuruecksetzen])

  function erstelleBriefingNeu(): void {
    if (prompt !== null) {
      void starteStream(prompt)
    }
  }

  if (ortId === undefined) {
    return (
      <section className="seitenkarte">
        <p className="seitenkarte__augenbraue">Dein Aufnahmeplan</p>
        <h1>Kein Ort ausgewählt</h1>
        <p className="seitenkarte__beschreibung">
          Suche zuerst auf der Startseite einen Ort und wähle einen Treffer aus.
          Danach kannst du hier das Briefing öffnen.
        </p>
        <Link className="briefingaktion" to="/">
          Zur Ortssuche
        </Link>
      </section>
    )
  }

  return (
    <section className="seitenkarte">
      <p className="seitenkarte__augenbraue">Dein Aufnahmeplan</p>
      <h1>{ort ? `Briefing für ${ort.name}` : 'Briefing'}</h1>

      {ort !== null && (
        <p className="seitenkarte__beschreibung">
          {ort.region ? `${ort.region}, ` : ''}
          {ort.land}
        </p>
      )}

      <dl className="parameterliste">
        <div>
          <dt>Datum</dt>
          <dd>{datumGueltig ? formatiereDatum(datumParam) : 'Ungültig'}</dd>
        </div>
        <div>
          <dt>Motiv</dt>
          <dd>{motiv ?? 'Ungültig'}</dd>
        </div>
        <div>
          <dt>Sonnenzeiten</dt>
          <dd>
            {sonnenzeiten !== null
              ? `${formatiereUhrzeit(sonnenzeiten.sonnenaufgang)} – ${formatiereUhrzeit(sonnenzeiten.sonnenuntergang)} Uhr`
              : '–'}
          </dd>
        </div>
      </dl>

      {!parameterGueltig && (
        <div className="ortseitenabschnitt">
          <FehlerAnzeige nachricht="Für das Briefing fehlen gültige Angaben zu Datum oder Motiv. Bitte wähle zuerst Tag und Motiv auf der Ortseite aus." />
          <div className="briefingausgabe__aktionen">
            <Link
              className="sekundaeraktion"
              to={hatGueltigeId ? `/ort/${id}` : '/'}
            >
              {hatGueltigeId ? 'Zur Ortseite' : 'Zur Ortssuche'}
            </Link>
          </div>
        </div>
      )}

      {parameterGueltig && ortStatus === 'loading' && (
        <div className="ortseitenabschnitt">
          <LadeAnzeige nachricht="Ortsdaten werden geladen ..." />
        </div>
      )}

      {parameterGueltig && ortStatus === 'error' && ortFehler !== null && (
        <div className="ortseitenabschnitt">
          <FehlerAnzeige nachricht={ortFehler} />
          <div className="briefingausgabe__aktionen">
            <Link className="sekundaeraktion" to="/">
              Zur Ortssuche
            </Link>
          </div>
        </div>
      )}

      {parameterGueltig && ortStatus === 'success' && ort !== null && (
        <section
          className="ortseitenabschnitt"
          aria-labelledby="briefing-inhalt-titel"
        >
          <h2 id="briefing-inhalt-titel">KI-Fotobriefing</h2>

          {wetterStatus === 'loading' && (
            <LadeAnzeige nachricht="Wetterdaten werden geladen ..." />
          )}

          {wetterStatus === 'error' && wetterFehler !== null && (
            <FehlerAnzeige nachricht={wetterFehler} />
          )}

          {wetterStatus === 'success' && prompt === null && (
            <FehlerAnzeige nachricht="Für das gewählte Datum liegen keine Wetterdaten bei Tageslicht vor. Die Vorhersage umfasst die kommenden sieben Tage." />
          )}

          {wetterStatus === 'success' && prompt !== null && (
            <>
              <BriefingAusgabe
                text={text}
                status={kiStatus}
                fehler={kiFehler}
                onNeuErstellen={erstelleBriefingNeu}
                onAbbrechen={abbrechen}
              />
              <p className="quellenhinweis">
                Wetterdaten: Open-Meteo · Briefing-Erstellung: Google Gemini
              </p>
            </>
          )}

          <div className="briefingausgabe__aktionen">
            <Link className="sekundaeraktion" to={`/ort/${ort.id}`}>
              Zurück zur Ortseite
            </Link>
          </div>
        </section>
      )}
    </section>
  )
}

export default BriefingSeite
