import type { JSX } from 'react'
import type { LadeStatus } from '../typen'
import FehlerAnzeige from './FehlerAnzeige'
import LadeAnzeige from './LadeAnzeige'

interface BriefingAusgabeProps {
  text: string
  status: LadeStatus
  fehler: string | null
  onNeuErstellen: () => void
  onAbbrechen: () => void
}

function BriefingAusgabe({
  text,
  status,
  fehler,
  onNeuErstellen,
  onAbbrechen,
}: BriefingAusgabeProps): JSX.Element {
  const absaetze = text
    .split(/\n{2,}/)
    .map((absatz: string): string => absatz.trim())
    .filter((absatz: string): boolean => absatz.length > 0)

  const istAmLaden = status === 'loading'
  const hatText = absaetze.length > 0

  return (
    <div className="briefingbereich">
      {istAmLaden && !hatText && (
        <LadeAnzeige nachricht="KI-Briefing wird erstellt ..." />
      )}

      {hatText && (
        <article
          className="briefingausgabe"
          aria-live="polite"
          aria-busy={istAmLaden}
        >
          <div className="briefingausgabe__text">
            {absaetze.map((absatz: string, index: number): JSX.Element => (
              <p key={index}>{absatz}</p>
            ))}
          </div>
          {istAmLaden && (
            <p className="briefingausgabe__streamhinweis" role="status">
              Briefing wird geschrieben ...
            </p>
          )}
        </article>
      )}

      {status === 'error' && fehler !== null && (
        <FehlerAnzeige nachricht={fehler} />
      )}

      {status === 'idle' && hatText && (
        <p className="statushinweis">
          Die Erstellung wurde abgebrochen.
        </p>
      )}

      <div className="briefingausgabe__aktionen">
        {istAmLaden ? (
          <button
            className="sekundaeraktion"
            type="button"
            onClick={onAbbrechen}
          >
            Abbrechen
          </button>
        ) : (
          <button
            className="briefingaktion"
            type="button"
            onClick={onNeuErstellen}
          >
            {status === 'error' ? 'Erneut versuchen' : 'Briefing neu erstellen'}
          </button>
        )}
      </div>
    </div>
  )
}

export default BriefingAusgabe
