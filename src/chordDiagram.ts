// Draws a ukulele chord shape: four strings (G C E A, left to right), the nut at the top,
// a dot where each finger goes, and a small circle above any string played open.

import { STRING_NAMES, type Shape } from "./music";

const FRETS_SHOWN = 4;
const STRING_GAP = 16;
const FRET_GAP = 18;
const LEFT = 14;
const TOP = 16;

export function chordDiagram(shape: Shape): string {
  const width = LEFT * 2 + STRING_GAP * 3;
  const height = TOP + FRET_GAP * FRETS_SHOWN + 16;
  const parts: string[] = [];

  parts.push(`<rect x="${LEFT}" y="${TOP - 3}" width="${STRING_GAP * 3}" height="4" class="nut"/>`);
  for (let f = 1; f <= FRETS_SHOWN; f++) {
    const y = TOP + f * FRET_GAP;
    parts.push(`<line x1="${LEFT}" y1="${y}" x2="${LEFT + STRING_GAP * 3}" y2="${y}" class="fret"/>`);
  }
  STRING_NAMES.forEach((label, s) => {
    const x = LEFT + s * STRING_GAP;
    parts.push(`<line x1="${x}" y1="${TOP}" x2="${x}" y2="${TOP + FRET_GAP * FRETS_SHOWN}" class="string"/>`);
    parts.push(`<text x="${x}" y="${height - 2}" class="label">${label}</text>`);
    const fret = shape[s];
    if (fret === 0) {
      parts.push(`<circle cx="${x}" cy="${TOP - 9}" r="3.5" class="open"/>`);
    } else {
      parts.push(`<circle cx="${x}" cy="${TOP + (fret - 0.5) * FRET_GAP}" r="6" class="finger"/>`);
    }
  });

  return `<svg viewBox="0 0 ${width} ${height}" class="diagram" aria-hidden="true">${parts.join("")}</svg>`;
}
