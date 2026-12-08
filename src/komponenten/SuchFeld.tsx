import type { ChangeEvent, FormEvent, JSX } from 'react'
import { useState } from 'react'

interface SuchFeldProps {
  onSucheAbsenden: (suchbegriff: string) => void
}

function SuchFeld({ onSucheAbsenden }: SuchFeldProps): JSX.Element {
  const [suchbegriff, setSuchbegriff] = useState<string>('')
  const [fehler, setFehler] = useState<string | null>(null)

  function bearbeiteEingabe(ereignis: ChangeEvent<HTMLInputElement>): void {
    const neuerSuchbegriff = ereignis.currentTarget.value
    setSuchbegriff(neuerSuchbegriff)

    if (neuerSuchbegriff.trim().length >= 2) {
      setFehler(null)
    }
  }

  function ermittleFehler(wert: string): string | null {
    return wert.trim().length < 2
      ? 'Bitte gib mindestens zwei Zeichen ein.'
      : null
  }

  function pruefeEingabe(): void {
    setFehler(ermittleFehler(suchbegriff))
  }

  function sendeFormular(ereignis: FormEvent<HTMLFormElement>): void {
    ereignis.preventDefault()
    const bereinigterSuchbegriff = suchbegriff.trim()
    const neuerFehler = ermittleFehler(bereinigterSuchbegriff)
    setFehler(neuerFehler)

    if (neuerFehler === null) {
      setSuchbegriff(bereinigterSuchbegriff)
      onSucheAbsenden(bereinigterSuchbegriff)
    }
  }

  return (
    <form
      className="suchfeld"
      role="search"
      aria-label="Ortssuche"
      noValidate
      onSubmit={sendeFormular}
    >
      <label htmlFor="ortssuche">Ort suchen</label>
      <input
        id="ortssuche"
        name="ortssuche"
        type="search"
        required
        minLength={2}
        autoComplete="off"
        placeholder="Zum Beispiel Wien"
        value={suchbegriff}
        aria-invalid={fehler !== null}
        aria-describedby={
          fehler === null
            ? 'ortssuche-hinweis'
            : 'ortssuche-hinweis ortssuche-fehler'
        }
        onChange={bearbeiteEingabe}
        onBlur={pruefeEingabe}
      />
      <p id="ortssuche-hinweis" className="suchfeld__hinweis">
        Mindestens zwei Zeichen, z. B. Wien. Suche mit Enter oder „Suchen“.
      </p>
      {fehler !== null && (
        <p
          id="ortssuche-fehler"
          className="statusanzeige statusanzeige--fehler suchfeld__fehler"
          role="alert"
        >
          <span aria-hidden="true">⚠</span> {fehler}
        </p>
      )}
      <button className="suchfeld__absenden" type="submit">
        Suchen
      </button>
    </form>
  )
}

export default SuchFeld
