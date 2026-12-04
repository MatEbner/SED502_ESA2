import { useCallback } from 'react'
import type { Ort } from '../typen'
import useLocalStorage from './useLocalStorage'

const SPOTS_SCHLUESSEL = 'fotowetter-gespeicherte-spots'
const LEERE_SPOTS: Ort[] = []

interface UseGespeicherteSpotsErgebnis {
  spots: Ort[]
  istGespeichert: (ortId: number) => boolean
  speichereSpot: (ort: Ort) => void
  entferneSpot: (ortId: number) => void
  schalteSpotUm: (ort: Ort) => void
}

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === 'object' && wert !== null
}

function istOrt(wert: unknown): wert is Ort {
  if (!istObjekt(wert)) {
    return false
  }

  return (
    typeof wert.id === 'number' &&
    Number.isInteger(wert.id) &&
    typeof wert.name === 'string' &&
    typeof wert.land === 'string' &&
    (wert.region === undefined || typeof wert.region === 'string') &&
    typeof wert.breitengrad === 'number' &&
    typeof wert.laengengrad === 'number'
  )
}

function sindOrte(wert: unknown): wert is Ort[] {
  return Array.isArray(wert) && wert.every(istOrt)
}

function useGespeicherteSpots(): UseGespeicherteSpotsErgebnis {
  const [spots, setSpots] = useLocalStorage<Ort[]>(
    SPOTS_SCHLUESSEL,
    LEERE_SPOTS,
    sindOrte,
  )

  const istGespeichert = useCallback(
    (ortId: number): boolean =>
      spots.some((spot: Ort): boolean => spot.id === ortId),
    [spots],
  )

  const speichereSpot = useCallback(
    (ort: Ort): void => {
      setSpots((bisherigeSpots: Ort[]): Ort[] => {
        if (bisherigeSpots.some((spot: Ort): boolean => spot.id === ort.id)) {
          return bisherigeSpots
        }

        return [...bisherigeSpots, ort]
      })
    },
    [setSpots],
  )

  const entferneSpot = useCallback(
    (ortId: number): void => {
      setSpots((bisherigeSpots: Ort[]): Ort[] =>
        bisherigeSpots.filter((spot: Ort): boolean => spot.id !== ortId),
      )
    },
    [setSpots],
  )

  const schalteSpotUm = useCallback(
    (ort: Ort): void => {
      setSpots((bisherigeSpots: Ort[]): Ort[] => {
        const bereitsVorhanden = bisherigeSpots.some(
          (spot: Ort): boolean => spot.id === ort.id,
        )

        if (bereitsVorhanden) {
          return bisherigeSpots.filter(
            (spot: Ort): boolean => spot.id !== ort.id,
          )
        }

        return [...bisherigeSpots, ort]
      })
    },
    [setSpots],
  )

  return {
    spots,
    istGespeichert,
    speichereSpot,
    entferneSpot,
    schalteSpotUm,
  }
}

export default useGespeicherteSpots
