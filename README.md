# Fotowetter-Planer

Der Fotowetter-Planer unterstützt Fotograf:innen dabei, passende Zeitfenster
für ein Motiv zu finden. Nach der Suche eines Orts zeigt die Anwendung
Sonnenauf- und -untergang sowie stündliche Wetterdaten. Ein erklärbarer
Foto-Score berücksichtigt Bewölkung, Regen, Wind, Motiv und Goldene Stunde.
Zusätzlich erstellt ein KI-Briefing per Live-Streaming konkrete
Aufnahmeempfehlungen, und bevorzugte Orte lassen sich als Spots speichern.

## Technologien

- React 19 mit funktionalen Komponenten
- TypeScript im Strict Mode
- Vite als Entwicklungsserver und Build-Tool
- React Router im Declarative Mode
- CSS mit Variablen und responsiven Layoutregeln

Für Vite 8 wird Node.js 20.19 oder neuer aus der 20er-Reihe beziehungsweise
Node.js 22.12 oder neuer benötigt. Node.js 21 wird nicht unterstützt.

## APIs und Datennutzung

Die Anwendung verwendet die öffentlichen APIs von
[Open-Meteo](https://open-meteo.com/):

- **Geocoding-Suche:** `GET https://geocoding-api.open-meteo.com/v1/search`
  mit Suchbegriff, maximal acht Ergebnissen und deutscher Sprache.
- **Ort per ID:** `GET https://geocoding-api.open-meteo.com/v1/get?id=...`
  zum Laden eines ausgewählten Ortes.
- **Wettervorhersage:** `GET https://api.open-meteo.com/v1/forecast` mit
  stündlicher Bewölkung, Regenwahrscheinlichkeit und Wind sowie täglichen
  Sonnenzeiten. Die Anwendung lädt sieben Tage pro Ort.

Die parallelen API-Arrays werden in typisierte Orts- und Wetterobjekte
umgewandelt. Lade-, Erfolgs-, Fehler- und Keine-Treffer-Zustände werden in der
Oberfläche getrennt behandelt.

Open-Meteo bei der Anzeige der Daten als Quelle nennen. Die kostenlose Nutzung
ist für nicht-kommerzielle Projekte vorgesehen; die
[Nutzungsbedingungen](https://open-meteo.com/en/terms) sind einzuhalten.

### KI-Feature (Google Gemini API)

Für das KI-Fotobriefing bindet die Anwendung die REST-API von
[Google Gemini](https://ai.google.dev/) direkt über `fetch` und Server-Sent
Events (SSE) ein:

- **Endpunkt:** `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse`
- **Authentifizierung:** Über den HTTP-Header `x-goog-api-key` mit dem Schlüssel
  aus `VITE_LLM_API_KEY` in der lokalen `.env`-Datei.
- **Prompt & Mehrwert:** `baueBriefingPrompt` wandelt die vorbereiteten
  `BriefingDaten` (Ort, Datum, Motiv, Sonnenzeiten, Top-Zeitfenster und
  stündliche Tageslicht-Wetterwerte mit Foto-Score) in eine strukturierte
  Anfrage um. Die Antwort liefert empfohlene Zeitfenster, eine Einordnung von
  Licht und Wetter, motivspezifische Tipps sowie Risiken/Plan B.
- **Streaming & Abbruch:** Der Custom Hook `useAIStream` liest die Antwort
  chunkweise per `ReadableStreamDefaultReader` und `TextDecoder` aus und
  aktualisiert die Anzeige laufend. Laufende Anfragen können abgebrochen werden
  und werden beim Verlassen der Ansicht per `AbortController` beendet.
- **Fehlerbehandlung:** Fehlender oder ungültiger API-Schlüssel, Rate-Limits
  (HTTP 429), Netzwerk-/Serverfehler, ungültige URL-Parameter sowie Daten
  außerhalb der 7-Tage-Vorhersage werden getrennt abgefangen und verständlich
  angezeigt.

## Installation und Start

Voraussetzung ist eine unterstützte Node.js-Version (siehe oben).

```bash
npm install
```

Lege für die lokale Konfiguration eine `.env`-Datei auf Basis der Vorlage an:

```bash
cp .env.example .env
```

(Unter Windows PowerShell: `Copy-Item .env.example .env`)

Trage anschließend deinen persönlichen Google-Gemini-API-Schlüssel (erstellbar
über [Google AI Studio](https://aistudio.google.com/apikey)) in `.env` ein:

```env
VITE_LLM_API_KEY=dein_api_schluessel
```

`.env` ist in `.gitignore` eingetragen und darf nicht committed werden. Ohne
eingetragenen Schlüssel bleibt die restliche Anwendung nutzbar, auf der
Briefing-Seite erscheint dann ein entsprechender Hinweis.

Starte anschließend den Entwicklungsserver:

```bash
npm run dev
```

Produktionsbuild und TypeScript-Prüfung:

```bash
npm run build
```

## Routen

| Route                                             | Ansicht                                         |
| ------------------------------------------------- | ----------------------------------------------- |
| `/`                                               | Startseite mit Ortssuche                        |
| `/ort/:id`                                        | Ortsdetails, Datum, Motiv, Spot-Button und Zeitleiste |
| `/briefing/:id?datum=YYYY-MM-DD&motiv=Landschaft` | KI-Fotobriefing mit Live-Streaming              |
| `/spots`                                          | Gespeicherte Fotospots                          |

## Aufgabenverteilung

- **Teil 1 – Mathias Ebner:** Setup, Routing, Typen, Ortssuche, Wetterdaten,
  Zeitleiste, Foto-Score und Briefing-Daten.
- **Teil 2 – Maid Kero:** LLM-Anbindung und Streaming (Google Gemini),
  Prompt-Aufbereitung, Briefing-Ausgabe mit Fehlerbehandlung sowie gespeicherte
  Spots mit `localStorage`.

## Projektstruktur

```text
src/
  komponenten/  Wiederverwendbare UI-Komponenten
  hooks/        Hooks für Ortssuche, Ortsdaten, Wetter, KI-Streaming und Spots
  seiten/       Start-, Ort-, Briefing- und Spots-Seite
  typen/        Gemeinsamer TypeScript-Datenvertrag
  utils/        Foto-Score, Briefing-Daten/-Prompt und Open-Meteo-Aufbereitung
  App.tsx       Routing
  main.tsx      React-Einstiegspunkt
  style.css     Gemeinsames Designsystem
```

## Projektstand

### Teil 1 – abgeschlossen

- [x] Vite-, React- und TypeScript-Grundgerüst mit React Router
- [x] Vier Ansichten und gemeinsame Navigation
- [x] Gemeinsame Typen und Lade-/Fehleranzeigen
- [x] Debouncte Ortssuche mit Open-Meteo Geocoding
- [x] Wetter-Hooks mit Aufbereitung der parallelen API-Arrays
- [x] Datums- und Motivwahl sowie stündliche Wetter-Zeitleiste
- [x] Foto-Score, Goldene Stunde und Briefing-Daten

### Teil 2 – abgeschlossen

- [x] `useAIStream` mit Streaming und Fehlerbehandlung
- [x] `baueBriefingPrompt` für die Briefing-Anfrage
- [x] Briefing-Seite mit `BriefingAusgabe`
- [x] Gespeicherte Spots mit `useLocalStorage`
- [x] Spots-Seite mit gespeicherten Einträgen
- [x] `SpotButton` in der Ortseite einbauen
- [x] Fehlerfälle beim KI-Briefing behandeln
- [x] README-Abschnitt zum KI-Feature ergänzen

## Wichtige Schnittstellen

| Schnittstelle                                                                                    | Dateipfad                             |
| ------------------------------------------------------------------------------------------------ | ------------------------------------- |
| `useDebounce`                                                                                    | `src/hooks/useDebounce.ts`            |
| `useGeocoding`                                                                                   | `src/hooks/useGeocoding.ts`           |
| `useOrt`                                                                                         | `src/hooks/useOrt.ts`                 |
| `useWetter`                                                                                      | `src/hooks/useWetter.ts`              |
| `useAIStream`                                                                                    | `src/hooks/useAIStream.ts`            |
| `useLocalStorage`                                                                                | `src/hooks/useLocalStorage.ts`        |
| `useGespeicherteSpots`                                                                           | `src/hooks/useGespeicherteSpots.ts`   |
| `berechneFotoScore`, `istGoldeneStunde`, `istImTageslicht`, `besteZeitfenster`                   | `src/utils/fotoScore.ts`              |
| `baueBriefingDaten`, `baueBriefingPrompt`                                                        | `src/utils/briefing.ts`               |
| `leseOpenMeteoOrt`                                                                               | `src/utils/openMeteo.ts`              |
| `BriefingAusgabe`                                                                                | `src/komponenten/BriefingAusgabe.tsx` |
| `SpotButton`                                                                                     | `src/komponenten/SpotButton.tsx`      |
| `Motiv`, `LadeStatus`, `Ort`, `WetterStunde`, `BewerteteStunde`, `Sonnenzeiten`, `BriefingDaten` | `src/typen/index.ts`                  |

## Konventionen

- Komponenten sind funktionale Komponenten mit typisierten Props-Interfaces.
- Komponenten-Dateien verwenden PascalCase, Hooks und Funktionen camelCase.
- Variablen, Funktionen und UI-Texte sind deutsch benannt, sofern keine
  externe API-Bezeichnung verwendet wird.
- Daten werden in Custom Hooks mit `fetch`, `response.ok` und
  `AbortController` geladen. Zustände werden unveränderlich aktualisiert.
- TypeScript bleibt strikt; `any` wird nicht verwendet.
- Für Navigation wird React Router im Declarative Mode verwendet.
- Lokale Open-Meteo-Zeitstrings werden nicht mit `new Date()` geparst.
  Uhrzeiten werden aus den String-Teilen gelesen.
- Keine zusätzlichen UI-, CSS- oder Datenlade-Bibliotheken ohne vorherige
  Abstimmung hinzufügen.
- API-Schlüssel und andere Geheimnisse gehören nicht in den Quellcode oder ins
  Repository.

## AI-Einsatz (Teil 1)

Als AI-Tool habe ich GitHub Copilot in VS Code eingesetzt, vor allem als Sparringpartner. Ich habe die Seite Schritt für Schritt gemeinsam mit dem Copilot-Chat aufgebaut und beim Programmieren auch die Autovervollständigung (Autocomplete) von Copilot genutzt. Auch wenn Fehler aufgetreten sind, habe ich sehr oft AI zur Hilfe genommen.

## AI-Einsatz (Teil 2)

Für Teil 2 habe ich einen KI-Coding-Assistenten (Google Antigravity / Gemini) schrittweise bei der Umsetzung unterstützend eingesetzt – insbesondere für die Anbindung der Google-Gemini-Streaming-API (`useAIStream` mit SSE-Verarbeitung und Fehlerbehandlung), die Prompt-Aufbereitung (`baueBriefingPrompt`), die Persistenz-Hooks (`useLocalStorage`, `useGespeicherteSpots`) sowie die Briefing- und Spots-Ansichten. Alle Schritte wurden einzeln geprüft, lokal im Browser getestet (Streaming, Fehlerfälle, Speichern/Entfernen von Spots) und über `tsc && vite build` auf Typfehler kontrolliert.
