import type { JSX } from 'react'

interface SpotButtonProps {
  gespeichert: boolean
  onUmschalten: () => void
}

function SpotButton({
  gespeichert,
  onUmschalten,
}: SpotButtonProps): JSX.Element {
  return (
    <button
      className={`spotbutton${gespeichert ? ' spotbutton--aktiv' : ''}`}
      type="button"
      aria-pressed={gespeichert}
      title={
        gespeichert
          ? 'Aus den gemerkten Spots entfernen'
          : 'Ort in den gemerkten Spots speichern'
      }
      onClick={onUmschalten}
    >
      <span aria-hidden="true">{gespeichert ? '★' : '☆'}</span>
      <span>{gespeichert ? 'Spot gemerkt' : 'Spot merken'}</span>
    </button>
  )
}

export default SpotButton
