# Fotowetter-Planer

Der Fotowetter-Planer unterstützt Fotograf:innen dabei, passende Zeitfenster
für ein Motiv zu finden. Nach der Suche eines Orts zeigt die Anwendung
Sonnenauf- und -untergang, stündliche Wetterdaten und einen erklärbaren
Foto-Score. Ein gestreamtes KI-Briefing erstellt einen Aufnahmeplan; passende
Orte lassen sich als Spots speichern.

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

Für das KI-Briefing wird die Gemini-API mit `VITE_LLM_API_KEY` verwendet. Die
Antwort wird gestreamt. Gespeicherte Spots werden im Browser in `localStorage`
abgelegt; eine automatische Standortermittlung findet nicht statt.

Open-Meteo wird in der Oberfläche als Datenquelle genannt. Die kostenlose
Nutzung ist für nicht-kommerzielle Projekte vorgesehen; die
[Nutzungsbedingungen](https://open-meteo.com/en/terms) sind einzuhalten.

## Installation und Start

Voraussetzung ist eine unterstützte Node.js-Version (siehe oben).

```bash
npm install
```

Lege für die lokale Konfiguration eine `.env`-Datei auf Basis der Vorlage an:

```powershell
Copy-Item .env.example .env
```

Trage `VITE_LLM_API_KEY` in `.env` ein, damit das KI-Briefing die Gemini-API
aufrufen kann. `.env` ist in `.gitignore` eingetragen und darf nicht committed
werden.

Variablen mit `VITE_`-Präfix werden in den Client-Build eingebunden und sind im
Browser sichtbar. Sie schützen daher keinen privaten Produktionsschlüssel.

Starte anschließend den Entwicklungsserver:

```bash
npm run dev
```

Produktionsbuild und TypeScript-Prüfung:

```bash
npm run build
```

Produktionsbuild lokal ansehen:

```bash
npm run preview
```

## Routen

| Route                                             | Ansicht                                          |
| ------------------------------------------------- | ------------------------------------------------ |
| `/`                                               | Startseite mit Ortssuche                         |
| `/ort`                                            | Hinweis, dass zuerst ein Ort gesucht werden muss |
| `/ort/:id`                                        | Ortsdetails, Datum, Motiv und Wetter-Zeitleiste  |
| `/briefing`                                       | Hinweis, dass zuerst ein Ort gesucht werden muss |
| `/briefing/:id?datum=YYYY-MM-DD&motiv=Landschaft` | Gestreamtes KI-Briefing für Ort, Datum und Motiv |
| `/spots`                                          | Gespeicherte Orte                                |

## Aufgabenverteilung

- **Teil 1 – Mathias Ebner:** Setup, Routing, Typen, Ortssuche, Wetterdaten,
  Zeitleiste, Foto-Score, Briefing-Daten, Responsive Design, Barrierefreiheit.
- **Teil 2 – Maid Kero:** Gemini-Anbindung und Streaming, Briefing-Ausgabe,
  gespeicherte Spots, Deployment, Code Splitting, Hook-Wiederverwendung,
  benutzerfreundliche Fehlermeldungen.

## Projektstruktur

```text
src/
  komponenten/  Wiederverwendbare UI-Komponenten
  hooks/        Hooks für Ortssuche, Wetter, KI-Streaming und gespeicherte Spots
  seiten/       Start-, Ort-, Briefing- und Spots-Seite
  typen/        Gemeinsamer TypeScript-Datenvertrag
  utils/        Foto-Score, Briefing-Daten und Open-Meteo-Aufbereitung
  App.tsx       Routing
  main.tsx      React-Einstiegspunkt
  style.css     Gemeinsames Designsystem
```

### Screenshots

#### Start

![alt text]({57A3C4DE-51F4-42F7-A799-DF75D9B633E1}.png)

![alt text]({B561898F-5F97-46FB-B0CA-F972F8CECCF5}.png)

#### Ort

![alt text]({EB58582F-2467-432D-B978-FFDB09C5A069}.png)

![alt text]({733D9FD5-9F80-438F-9417-229D28711300}.png)

#### Briefing

![alt text]({C9FF928C-3CC1-4FF5-9BB4-F43FE1A45C01}.png)

![alt text]({80A7F0F4-2BE8-4895-BDF3-1536D5ED82B8}.png)

#### Spots

![alt text]({A74338E2-D406-44AB-A2D6-5AA1A08B6C84}.png)

![alt text]({85289429-8328-4E47-A8B0-1294E872EB0B}.png)

**Live-URL:** TODO (Teil 2)

## Wichtige Schnittstellen

| Schnittstelle                                                                                    | Dateipfad                           |
| ------------------------------------------------------------------------------------------------ | ----------------------------------- |
| `useGeocoding`                                                                                   | `src/hooks/useGeocoding.ts`         |
| `useOrt`                                                                                         | `src/hooks/useOrt.ts`               |
| `useWetter`                                                                                      | `src/hooks/useWetter.ts`            |
| `useAIStream`                                                                                    | `src/hooks/useAIStream.ts`          |
| `useGespeicherteSpots`                                                                           | `src/hooks/useGespeicherteSpots.ts` |
| `berechneFotoScore`, `istGoldeneStunde`, `istImTageslicht`, `besteZeitfenster`                   | `src/utils/fotoScore.ts`            |
| `baueBriefingDaten`, `baueBriefingPrompt`                                                        | `src/utils/briefing.ts`             |
| `leseOpenMeteoOrt`                                                                               | `src/utils/openMeteo.ts`            |
| `Motiv`, `LadeStatus`, `Ort`, `WetterStunde`, `BewerteteStunde`, `Sonnenzeiten`, `BriefingDaten` | `src/typen/index.ts`                |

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

## Persönlicher Rückblick

### Mathias Ebner

- **Was habe ich in diesem Semester gelernt?**
  Die Webentwicklungs-Basics kannte ich schon, daher war der Teil zu KI und Streaming für mich das Spannendste, weil er komplett neu war. Und ich habe gemerkt, dass bei einem Projekt im Team viel an der Dokumentation hängt. Weil mein Kollege nach mir weitergearbeitet hat, musste die README genau erklären, was fertig ist und was noch fehlt.
- **Was würde ich beim nächsten Projekt anders machen?** Responsive Design und Barrierefreiheit würde ich von Anfang an mitplanen, weil wir in ESA3 viel CSS aus ESA2 anpassen mussten. Im Team würde ich außerdem früher Schnittstellen festlegen, damit man parallel statt nacheinander arbeiten kann. Und der Gemini-Key liegt bei uns als VITE\_-Variable im Browser-Bundle, also für jeden auslesbar. Das würde ich nächstes Mal über eine serverlose Funktion lösen.

### Maid Kero

- **Was habe ich in diesem Semester gelernt?** TODO:
- **Was würde ich beim nächsten Projekt anders machen?** TODO:

## AI-Einsatz

### Teil 1 – Mathias Ebner

Als AI-Tool habe ich GitHub Copilot in VS Code eingesetzt, vor allem als Sparringpartner. Ich habe die Seite Schritt für Schritt gemeinsam mit dem Copilot-Chat aufgebaut und beim Programmieren auch die Autovervollständigung (Autocomplete) von Copilot genutzt. Auch wenn Fehler aufgetreten sind, habe ich sehr oft AI zur Hilfe genommen.

### Teil 2 – Maid Kero

Für Teil 2 habe ich einen KI-Coding-Assistenten (Google Antigravity / Gemini) schrittweise bei der Umsetzung unterstützend eingesetzt – insbesondere für die Anbindung der Google-Gemini-Streaming-API (useAIStream mit SSE-Verarbeitung und Fehlerbehandlung), die Prompt-Aufbereitung (baueBriefingPrompt), die Persistenz-Hooks (useLocalStorage, useGespeicherteSpots) sowie die Briefing- und Spots-Ansichten. Alle Schritte wurden einzeln geprüft, lokal im Browser getestet (Streaming, Fehlerfälle, Speichern/Entfernen von Spots) und über tsc && vite build auf Typfehler kontrolliert
