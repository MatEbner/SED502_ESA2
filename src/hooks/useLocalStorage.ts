import { useEffect, useRef, useState } from 'react'

type WertAktualisierung<T> = T | ((aktuellerWert: T) => T)
type WertPruefer<T> = (wert: unknown) => wert is T

function leseAusSpeicher<T>(
  schluessel: string,
  anfangswert: T,
  istGueltigerWert?: WertPruefer<T>,
): T {
  try {
    const gespeicherterText = window.localStorage.getItem(schluessel)

    if (gespeicherterText === null) {
      return anfangswert
    }

    const geparsterWert: unknown = JSON.parse(gespeicherterText)

    if (istGueltigerWert !== undefined) {
      return istGueltigerWert(geparsterWert) ? geparsterWert : anfangswert
    }

    return geparsterWert as T
  } catch {
    return anfangswert
  }
}

function useLocalStorage<T>(
  schluessel: string,
  anfangswert: T,
  istGueltigerWert?: WertPruefer<T>,
): [T, (neuerWert: WertAktualisierung<T>) => void] {
  const anfangswertRef = useRef<T>(anfangswert)
  const prueferRef = useRef<WertPruefer<T> | undefined>(istGueltigerWert)
  const vorherigerSchluesselRef = useRef<string>(schluessel)

  anfangswertRef.current = anfangswert
  prueferRef.current = istGueltigerWert

  const [wert, setWert] = useState<T>((): T =>
    leseAusSpeicher(schluessel, anfangswert, istGueltigerWert),
  )

  useEffect((): void => {
    if (vorherigerSchluesselRef.current !== schluessel) {
      vorherigerSchluesselRef.current = schluessel
      setWert(
        leseAusSpeicher(
          schluessel,
          anfangswertRef.current,
          prueferRef.current,
        ),
      )
      return
    }

    try {
      window.localStorage.setItem(schluessel, JSON.stringify(wert))
    } catch {
      // Speicherfehler (z. B. privater Modus oder volles Kontingent) ignorieren
    }
  }, [schluessel, wert])

  useEffect((): (() => void) => {
    function bearbeiteSpeicherAenderung(ereignis: StorageEvent): void {
      if (ereignis.key !== schluessel) {
        return
      }

      setWert(
        leseAusSpeicher(
          schluessel,
          anfangswertRef.current,
          prueferRef.current,
        ),
      )
    }

    window.addEventListener('storage', bearbeiteSpeicherAenderung)

    return (): void => {
      window.removeEventListener('storage', bearbeiteSpeicherAenderung)
    }
  }, [schluessel])

  return [wert, setWert]
}

export default useLocalStorage
