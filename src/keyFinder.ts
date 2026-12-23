// Works out a song's key from what the microphone hears.
//
// Many times a second the browser gives us a spectrum: how loud each frequency is. We fold every
// frequency onto one of the 12 notes, add up how strong each note is over the whole listen, then
// compare that note pattern with the typical pattern of each of the 24 major and minor keys
// (the Krumhansl–Kessler key profiles). The closest match is the best guess.

import type { Key, Mode } from "./music";

const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

const LOWEST_FREQUENCY = 60; // Hz, a little below the lowest bass notes we care about
const HIGHEST_FREQUENCY = 2000; // Hz, above this it is mostly overtones and cymbals

/** How loud (root mean square, 0–1) a moment must be to count as hearing the song. */
export const LOUD_ENOUGH = 0.01;
/** How many loud moments we need before trusting an answer (about two seconds). */
export const MOMENTS_NEEDED = 20;
/** Guesses closer than this count as a close call, so the second guess is shown too. */
export const CLOSE_CALL = 0.08;

/** How strong each of the 12 notes (0 = C … 11 = B) is in one spectrum given in decibels. */
export function spectrumToNoteStrengths(
  spectrumDb: Float32Array,
  sampleRate: number,
  fftSize: number,
): number[] {
  const strengths = new Array<number>(12).fill(0);
  const binWidth = sampleRate / fftSize;
  const firstBin = Math.max(1, Math.ceil(LOWEST_FREQUENCY / binWidth));
  const lastBin = Math.min(spectrumDb.length - 1, Math.floor(HIGHEST_FREQUENCY / binWidth));
  for (let bin = firstBin; bin <= lastBin; bin++) {
    const db = spectrumDb[bin];
    if (!Number.isFinite(db)) continue;
    const midi = 69 + 12 * Math.log2((bin * binWidth) / 440);
    const nearest = Math.round(midi);
    // Frequencies far from any real note (between two notes) count for less.
    const inTune = 1 - Math.abs(midi - nearest) * 2;
    strengths[((nearest % 12) + 12) % 12] += 10 ** (db / 20) * inTune;
  }
  return strengths;
}

function correlation(a: number[], b: number[]): number {
  const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
  const ma = mean(a);
  const mb = mean(b);
  let top = 0;
  let sa = 0;
  let sb = 0;
  for (let i = 0; i < a.length; i++) {
    top += (a[i] - ma) * (b[i] - mb);
    sa += (a[i] - ma) ** 2;
    sb += (b[i] - mb) ** 2;
  }
  return sa === 0 || sb === 0 ? 0 : top / Math.sqrt(sa * sb);
}

export interface RankedKey {
  key: Key;
  score: number;
}

/** All 24 keys, best match first. */
export function rankKeys(noteStrengths: number[]): RankedKey[] {
  const ranked: RankedKey[] = [];
  for (const mode of ["major", "minor"] as Mode[]) {
    const profile = mode === "major" ? MAJOR_PROFILE : MINOR_PROFILE;
    for (let tonic = 0; tonic < 12; tonic++) {
      const shifted = noteStrengths.map((_, note) => noteStrengths[(note + tonic) % 12]);
      ranked.push({ key: { tonic, mode }, score: correlation(shifted, profile) });
    }
  }
  return ranked.sort((a, b) => b.score - a.score);
}

export interface Guesses {
  best: Key;
  second?: Key;
}

export function chooseGuesses(ranked: RankedKey[]): Guesses {
  const [best, second] = ranked;
  if (second && best.score - second.score < CLOSE_CALL) {
    return { best: best.key, second: second.key };
  }
  return { best: best.key };
}

/** Collects moments of sound during one listen and gives the key guesses at the end. */
export class KeyFinder {
  private totals = new Array<number>(12).fill(0);
  private loudMoments = 0;

  constructor(
    private readonly sampleRate: number,
    private readonly fftSize: number,
  ) {}

  /** Add one moment: its spectrum in decibels and its loudness (root mean square, 0–1). */
  addFrame(spectrumDb: Float32Array, loudness: number): void {
    if (loudness < LOUD_ENOUGH) return;
    const strengths = spectrumToNoteStrengths(spectrumDb, this.sampleRate, this.fftSize);
    const sum = strengths.reduce((s, x) => s + x, 0);
    if (sum <= 0) return;
    // Each moment counts equally, so one loud bang can't drown out the rest of the song.
    strengths.forEach((s, note) => (this.totals[note] += s / sum));
    this.loudMoments++;
  }

  get heardEnough(): boolean {
    return this.loudMoments >= MOMENTS_NEEDED;
  }

  /** The best guess (and a second guess for a close call), or null if it hasn't heard enough. */
  guesses(): Guesses | null {
    if (!this.heardEnough) return null;
    return chooseGuesses(rankKeys(this.totals));
  }
}
