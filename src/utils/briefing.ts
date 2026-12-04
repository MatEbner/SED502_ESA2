import type {
  BewerteteStunde,
  BriefingDaten,
  Motiv,
  Ort,
  Sonnenzeiten,
} from '../typen'
import { besteZeitfenster, istGoldeneStunde } from './fotoScore'

function formatiereDatum(datum: string): string {
  const teile = datum.split('-')

  if (teile.length !== 3) {
    return datum
  }

  return `${teile[2]}.${teile[1]}.${teile[0]}`
}

function formatiereUhrzeit(zeit: string): string {
  return zeit.length >= 16 ? zeit.slice(11, 16) : zeit
}

function formatiereStunde(
  stunde: BewerteteStunde,
  sonnenzeiten: Sonnenzeiten,
): string {
  const uhrzeit = formatiereUhrzeit(stunde.zeit)
  const goldeneStundeHinweis = istGoldeneStunde(stunde.zeit, sonnenzeiten)
    ? ', Goldene Stunde'
    : ''

  return `- ${uhrzeit} Uhr: Score ${stunde.score}/100, Bewölkung ${stunde.bewoelkung}% (tief ${stunde.bewoelkungTief}%, mittel ${stunde.bewoelkungMittel}%, hoch ${stunde.bewoelkungHoch}%), Regen ${stunde.regenwahrscheinlichkeit}%, Wind ${stunde.wind} km/h${goldeneStundeHinweis}`
}

function baueBriefingDaten(
  ort: Ort,
  datum: string,
  motiv: Motiv,
  stunden: BewerteteStunde[],
  sonnenzeiten: Sonnenzeiten,
): BriefingDaten {
  return {
    ort: ort.name,
    datum,
    motiv,
    sonnenaufgang: sonnenzeiten.sonnenaufgang,
    sonnenuntergang: sonnenzeiten.sonnenuntergang,
    stunden,
  }
}

export function baueBriefingPrompt(daten: BriefingDaten): string {
  const sonnenzeiten: Sonnenzeiten = {
    sonnenaufgang: daten.sonnenaufgang,
    sonnenuntergang: daten.sonnenuntergang,
  }
  const topStunden = besteZeitfenster(daten.stunden, 3)
  const topZeilen =
    topStunden.length > 0
      ? topStunden
          .map(
            (stunde: BewerteteStunde): string =>
              `${formatiereUhrzeit(stunde.zeit)} Uhr (Score ${stunde.score}/100)`,
          )
          .join(', ')
      : 'Keine Daten vorhanden'

  const stundenZeilen =
    daten.stunden.length > 0
      ? daten.stunden
          .map((stunde: BewerteteStunde): string =>
            formatiereStunde(stunde, sonnenzeiten),
          )
          .join('\n')
      : '- Keine Tageslicht-Stunden vorhanden'

  return [
    'Erstelle ein kurzes, praxisnahes Foto-Briefing auf Deutsch für die folgende Planung.',
    'Stütze dich ausschließlich auf die angegebenen Wetter- und Sonnenzeiten und erfinde keine fehlenden Messwerte (wie Temperaturen) oder konkrete Straßennamen.',
    '',
    `Ort: ${daten.ort}`,
    `Datum: ${formatiereDatum(daten.datum)}`,
    `Motiv: ${daten.motiv}`,
    `Sonnenaufgang: ${formatiereUhrzeit(daten.sonnenaufgang)} Uhr`,
    `Sonnenuntergang: ${formatiereUhrzeit(daten.sonnenuntergang)} Uhr`,
    `Beste Zeitfenster laut Foto-Score: ${topZeilen}`,
    '',
    'Stündliche Wetterdaten bei Tageslicht:',
    stundenZeilen,
    '',
    'Gliedere die Antwort in vier knappe Abschnitte mit kurzen Überschriften (ohne Markdown-Sonderzeichen wie # oder **):',
    '1. Empfohlene Zeitfenster: Nenne die stärksten Uhrzeiten und begründe sie anhand von Licht, Bewölkung und Foto-Score.',
    '2. Licht- und Wetterlage: Fasse Wolkenverlauf, Regenrisiko und Wind im Tagesverlauf zusammen.',
    `3. Tipps für ${daten.motiv}: Gib konkrete fotografische Empfehlungen zu Perspektive, Lichtnutzung oder Ausrüstung (z. B. Stativ, Filter, Schutz bei Wind/Regen).`,
    '4. Risiken und Plan B: Worauf man achten sollte und wann sich ein Ausweichzeitfenster anbietet.',
    '',
    'Halte den Text insgesamt kompakt (ca. 180 bis 250 Wörter) und starte direkt mit dem ersten Abschnitt ohne Begrüßung.',
  ].join('\n')
}

export default baueBriefingDaten
