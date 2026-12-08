import type { JSX } from 'react'

interface SpotButtonProps {
  gespeichert: boolean
  ortName: string
  onUmschalten: () => void
}

function SpotButton({
  gespeichert,
  ortName,
  onUmschalten,
}: SpotButtonProps): JSX.Element {
  return (
    <button
      className={`spotbutton${gespeichert ? ' spotbutton--aktiv' : ''}`}
      type="button"
      aria-pressed={gespeichert}
      aria-label={
        gespeichert
          ? `${ortName}: Aus den gemerkten Spots entfernen`
          : `${ortName}: In den gemerkten Spots speichern`
      }
      onClick={onUmschalten}
    >
      <span aria-hidden="true">{gespeichert ? '★' : '☆'}</span>
      <span>{gespeichert ? 'Spot gemerkt' : 'Spot merken'}</span>
    </button>
  )
}

export default SpotButton
