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

Für das KI-Briefing wird die Gemini-API mit `VITE_LLM_API_KEY` verwendet. Die
Antwort wird gestreamt. Gespeicherte Spots werden im Browser in `localStorage`
abgelegt; eine automatische Standortermittlung findet nicht statt.

Open-Meteo wird in der Oberfläche als Datenquelle genannt. Die kostenlose
Nutzung ist für nicht-kommerzielle Projekte vorgesehen; die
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

Produktionsbuild lokal ansehen:

```bash
npm run preview
```

## Routen

| Route                                             | Ansicht                                               |
| ------------------------------------------------- | ----------------------------------------------------- |
| `/`                                               | Startseite mit Ortssuche                              |
| `/ort/:id`                                        | Ortsdetails, Datum, Motiv, Spot-Button und Zeitleiste |
| `/briefing/:id?datum=YYYY-MM-DD&motiv=Landschaft` | KI-Fotobriefing mit Live-Streaming                    |
| `/spots`                                          | Gespeicherte Fotospots                                |

## Aufgabenverteilung

- **Teil 1 – Mathias Ebner:** Setup, Routing, Typen, Ortssuche, Wetterdaten,
  Zeitleiste, Foto-Score, Briefing-Daten, Responsive Design, Barrierefreiheit,
  Suchformular-Validierung und App-Screenshots.
- **Teil 2 – Maid Kero:** Deployment, Deployment-Umgebungsvariablen,
  SPA-Routing-Fallback, Code Splitting, Lighthouse-Nachweise und Live-URL.
  Gemini-Anbindung, Streaming, Prompt-Aufbereitung, gespeicherte Spots,
  Hook-Wiederverwendung und KI-Fehlerbehandlung sind bereits umgesetzt.

## Projektstruktur

```text
src/
  komponenten/  Wiederverwendbare UI-Komponenten
  hooks/        Hooks für Ortssuche, Wetter, KI-Streaming und gespeicherte Spots
  seiten/       Start-, Ort-, Briefing- und Spots-Seite
  typen/        Gemeinsamer TypeScript-Datenvertrag
  utils/        Foto-Score, Briefing-Daten/-Prompt und Open-Meteo-Aufbereitung
  App.tsx       Routing
  main.tsx      React-Einstiegspunkt
  style.css     Gemeinsames Designsystem
```

## Projektstand

### Teil 1 – Mathias: erledigt

- [x] Vite-, React- und TypeScript-Grundgerüst mit React Router
- [x] Vier Ansichten und gemeinsame Navigation
- [x] Gemeinsame Typen und Lade-/Fehleranzeigen
- [x] Ortssuche mit Open-Meteo Geocoding, Formularvalidierung und Absenden
- [x] Wetter-Hooks mit Aufbereitung der parallelen API-Arrays
- [x] Datums- und Motivwahl sowie stündliche Wetter-Zeitleiste
- [x] Foto-Score, Goldene Stunde und Briefing-Daten
- [x] Mobile-first Responsive Design mit Layouts ab 320px
- [x] Semantische UI, sichtbare Tastaturfokusse, Kontrastanpassungen,
      ausreichend große Bedienelemente und Reduced Motion
- [x] Zugängliche Labels, Formularfehler und Statusmeldungen
- [x] Screenshots der App-Ansichten in Desktop- und Mobilformaten
- [x] Persönlicher Rückblick für Teil 1

### Bereits erledigt – Teil 2

- [x] `useAIStream` mit Streaming und Fehlerbehandlung
- [x] `baueBriefingPrompt` für die Briefing-Anfrage
- [x] Briefing-Seite mit `BriefingAusgabe`
- [x] Gespeicherte Spots mit `useLocalStorage` und `useGespeicherteSpots`
- [x] Spots-Seite mit gespeicherten Einträgen
- [x] `SpotButton` in der Ortseite
- [x] Fehlerfälle beim KI-Briefing behandeln
- [x] README-Abschnitt zum KI-Feature ergänzen
- [x] `useGespeicherteSpots` in Ort- und Spots-Seite wiederverwenden
- [x] AI-Einsatz-Dokumentation für Teil 2

## Screenshots

### Start

![Fotowetter-Planer: Startseite im Desktop-Layout mit Ortssuche]({57A3C4DE-51F4-42F7-A799-DF75D9B633E1}.png)

![Fotowetter-Planer: Startseite im Mobil-Layout mit Ortssuche]({B561898F-5F97-46FB-B0CA-F972F8CECCF5}.png)

### Ort

![Fotowetter-Planer: Ortsseite im Desktop-Layout mit Wetter-Zeitleiste]({EB58582F-2467-432D-B978-FFDB09C5A069}.png)

![Fotowetter-Planer: Ortsseite im Mobil-Layout mit Wetter-Zeitleiste]({733D9FD5-9F80-438F-9417-229D28711300}.png)

### Briefing

![Fotowetter-Planer: Briefing-Seite im Desktop-Layout]({C9FF928C-3CC1-4FF5-9BB4-F43FE1A45C01}.png)

![Fotowetter-Planer: Briefing-Seite im Mobil-Layout]({80A7F0F4-2BE8-4895-BDF3-1536D5ED82B8}.png)

### Spots

![Fotowetter-Planer: gespeicherte Spots im Desktop-Layout]({A74338E2-D406-44AB-A2D6-5AA1A08B6C84}.png)

![Fotowetter-Planer: gespeicherte Spots im Mobil-Layout]({85289429-8328-4E47-A8B0-1294E872EB0B}.png)

## Noch offen – Maid Kero (Teil 2)

- [ ] Anwendung auf Vercel oder Netlify deployen und öffentlich erreichbar machen
- [ ] `VITE_LLM_API_KEY` als Deployment-Umgebungsvariable konfigurieren.
      Wichtig: `VITE_`-Werte werden in den Client-Build eingebunden und sind im
      Browser auslesbar; keinen privaten Schlüssel als geheim betrachten.
- [ ] SPA-Routing-Fallback konfigurieren, damit direkte Routenaufrufe
      funktionieren (`vercel.json` oder `public/_redirects`)
- [ ] Mindestens zwei Seiten mit `React.lazy()` und `Suspense` laden;
      `LadeAnzeige` als Fallback verwenden
- [ ] `npm run build` ohne Fehler und Warnungen ausführen
- [ ] Die öffentliche Live-URL hier eintragen
- [ ] Persönlichen Rückblick für Teil 2 (maximal 200 Wörter) ergänzen

**Live-URL:** TODO (Teil 2)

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

## AI-Einsatz (Teil 2)

Für Teil 2 habe ich einen KI-Coding-Assistenten (Google Antigravity / Gemini) schrittweise bei der Umsetzung unterstützend eingesetzt – insbesondere für die Anbindung der Google-Gemini-Streaming-API (`useAIStream` mit SSE-Verarbeitung und Fehlerbehandlung), die Prompt-Aufbereitung (`baueBriefingPrompt`), die Persistenz-Hooks (`useLocalStorage`, `useGespeicherteSpots`) sowie die Briefing- und Spots-Ansichten. Alle Schritte wurden einzeln geprüft, lokal im Browser getestet (Streaming, Fehlerfälle, Speichern/Entfernen von Spots) und über `tsc && vite build` auf Typfehler kontrolliert.
