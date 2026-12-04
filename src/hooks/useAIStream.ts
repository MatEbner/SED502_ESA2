import { useCallback, useEffect, useRef, useState } from 'react'
import type { LadeStatus } from '../typen'

const GEMINI_MODELL = 'gemini-3.5-flash-lite'
const GEMINI_STREAM_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODELL}:streamGenerateContent?alt=sse`

interface UseAIStreamErgebnis {
  text: string
  status: LadeStatus
  fehler: string | null
  starteStream: (prompt: string) => Promise<void>
  abbrechen: () => void
  zuruecksetzen: () => void
}

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === 'object' && wert !== null
}

function leseGeminiFehlerMeldung(httpStatus: number): string {
  if (httpStatus === 400) {
    return 'Die Anfrage an die Gemini-API war ungültig.'
  }

  if (httpStatus === 401 || httpStatus === 403) {
    return 'Der konfigurierte API-Schlüssel ist ungültig oder hat keine Berechtigung.'
  }

  if (httpStatus === 404) {
    return 'Das konfigurierte Gemini-Modell wurde nicht gefunden.'
  }

  if (httpStatus === 429) {
    return 'Das Anfrage-Limit der Gemini-API wurde erreicht. Bitte versuche es in Kürze erneut.'
  }

  if (httpStatus >= 500) {
    return 'Der Gemini-Dienst ist momentan nicht erreichbar. Bitte versuche es später erneut.'
  }

  return 'Die KI-Antwort konnte nicht geladen werden.'
}

function leseTextAusChunk(daten: unknown): string {
  if (!istObjekt(daten) || !Array.isArray(daten.candidates)) {
    return ''
  }

  const ersterKandidat: unknown = daten.candidates[0]

  if (!istObjekt(ersterKandidat) || !istObjekt(ersterKandidat.content)) {
    return ''
  }

  const teile = ersterKandidat.content.parts

  if (!Array.isArray(teile)) {
    return ''
  }

  let ausgabe = ''

  for (const teil of teile) {
    if (
      istObjekt(teil) &&
      teil.thought !== true &&
      typeof teil.text === 'string'
    ) {
      ausgabe += teil.text
    }
  }

  return ausgabe
}

function leseTextAusSseBlock(block: string): string {
  const datenZeilen = block
    .split('\n')
    .filter((zeile: string): boolean => zeile.startsWith('data:'))
    .map((zeile: string): string => zeile.slice(5).trim())

  if (datenZeilen.length === 0) {
    return ''
  }

  const inhalt = datenZeilen.join('\n')

  if (inhalt === '' || inhalt === '[DONE]') {
    return ''
  }

  try {
    const geparst: unknown = JSON.parse(inhalt)
    return leseTextAusChunk(geparst)
  } catch {
    return ''
  }
}

function useAIStream(): UseAIStreamErgebnis {
  const [text, setText] = useState<string>('')
  const [status, setStatus] = useState<LadeStatus>('idle')
  const [fehler, setFehler] = useState<string | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  const abbrechen = useCallback((): void => {
    const aktiverController = controllerRef.current

    if (aktiverController === null) {
      return
    }

    controllerRef.current = null
    aktiverController.abort()
    setStatus((aktuellerStatus: LadeStatus): LadeStatus =>
      aktuellerStatus === 'loading' ? 'idle' : aktuellerStatus,
    )
  }, [])

  const zuruecksetzen = useCallback((): void => {
    const aktiverController = controllerRef.current

    if (aktiverController !== null) {
      controllerRef.current = null
      aktiverController.abort()
    }

    setText('')
    setFehler(null)
    setStatus('idle')
  }, [])

  const starteStream = useCallback(async (prompt: string): Promise<void> => {
    const vorherigerController = controllerRef.current

    if (vorherigerController !== null) {
      controllerRef.current = null
      vorherigerController.abort()
    }

    const bereinigterPrompt = prompt.trim()

    if (bereinigterPrompt.length === 0) {
      setText('')
      setFehler('Für das KI-Briefing fehlt eine gültige Anfrage.')
      setStatus('error')
      return
    }

    const apiSchluessel =
      typeof import.meta.env.VITE_LLM_API_KEY === 'string'
        ? import.meta.env.VITE_LLM_API_KEY.trim()
        : ''

    if (apiSchluessel.length === 0) {
      setText('')
      setFehler(
        'Kein API-Schlüssel konfiguriert. Bitte trage VITE_LLM_API_KEY in deiner lokalen .env-Datei ein.',
      )
      setStatus('error')
      return
    }

    const controller = new AbortController()
    controllerRef.current = controller

    setText('')
    setFehler(null)
    setStatus('loading')

    let reader: ReadableStreamDefaultReader<Uint8Array> | null = null

    try {
      const antwort = await fetch(GEMINI_STREAM_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiSchluessel,
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: bereinigterPrompt }],
            },
          ],
        }),
        signal: controller.signal,
      })

      if (!antwort.ok) {
        throw new Error(leseGeminiFehlerMeldung(antwort.status))
      }

      if (antwort.body === null) {
        throw new Error('Die Antwort enthält keinen lesbaren Stream.')
      }

      reader = antwort.body.getReader()
      const decoder = new TextDecoder('utf-8')
      let puffer = ''
      let hatInhaltErhalten = false

      while (true) {
        const { value, done } = await reader.read()

        if (controllerRef.current !== controller) {
          return
        }

        if (value !== undefined) {
          puffer += decoder.decode(value, { stream: true })
        }

        if (done) {
          puffer += decoder.decode()
        }

        const bloecke = puffer.replaceAll('\r\n', '\n').split('\n\n')
        puffer = done ? '' : (bloecke.pop() ?? '')

        let neuerText = ''

        for (const block of bloecke) {
          neuerText += leseTextAusSseBlock(block)
        }

        if (neuerText.length > 0) {
          hatInhaltErhalten = true
          setText((bisherigerText: string): string => bisherigerText + neuerText)
        }

        if (done) {
          break
        }
      }

      if (controllerRef.current !== controller) {
        return
      }

      if (!hatInhaltErhalten) {
        throw new Error('Die KI hat keine Antwort zurückgegeben.')
      }

      setStatus('success')
    } catch (ursache: unknown) {
      if (
        controllerRef.current !== controller ||
        (ursache instanceof DOMException && ursache.name === 'AbortError')
      ) {
        return
      }

      const fehlermeldung =
        ursache instanceof Error &&
        (ursache.message.startsWith('Die ') ||
          ursache.message.startsWith('Der ') ||
          ursache.message.startsWith('Das '))
          ? ursache.message
          : 'Das KI-Briefing konnte nicht geladen werden. Bitte prüfe deine Verbindung und versuche es erneut.'

      setFehler(fehlermeldung)
      setStatus('error')
    } finally {
      if (reader !== null) {
        reader.releaseLock()
      }

      if (controllerRef.current === controller) {
        controllerRef.current = null
      }
    }
  }, [])

  useEffect((): (() => void) => {
    return (): void => {
      const aktiverController = controllerRef.current

      if (aktiverController !== null) {
        controllerRef.current = null
        aktiverController.abort()
      }
    }
  }, [])

  return { text, status, fehler, starteStream, abbrechen, zuruecksetzen }
}

export default useAIStream
