import { describe, expect, it } from "vitest";
import { KeyFinder, chooseGuesses, rankKeys, spectrumToNoteStrengths } from "./keyFinder";
import { keyName } from "./music";

const SAMPLE_RATE = 48000;
const FFT_SIZE = 8192;
const LOUD = 0.1;
const QUIET = 0.001;

const midiToFrequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** A fake microphone spectrum (in decibels, like the browser gives) with these notes and some harmonics. */
function spectrumOf(midiNotes: number[], harmonics = 4): Float32Array {
  const bins = FFT_SIZE / 2;
  const linear = new Float32Array(bins).fill(1e-5);
  for (const midi of midiNotes) {
    for (let harmonic = 1; harmonic <= harmonics; harmonic++) {
      const bin = Math.round((midiToFrequency(midi) * harmonic) / (SAMPLE_RATE / FFT_SIZE));
      if (bin < bins) linear[bin] += 1 / harmonic;
    }
  }
  return linear.map((v) => 20 * Math.log10(v));
}

function listenTo(chordsInMidi: number[][], repeats = 10, harmonics = 4, loudness = LOUD): KeyFinder {
  const finder = new KeyFinder(SAMPLE_RATE, FFT_SIZE);
  for (let r = 0; r < repeats; r++) {
    for (const notes of chordsInMidi) finder.addFrame(spectrumOf(notes, harmonics), loudness);
  }
  return finder;
}

// Chords with a bass note, as MIDI note numbers (60 = middle C).
const C = [48, 60, 64, 67];
const F = [41, 60, 65, 69];
const G = [43, 59, 62, 67];
const Am = [45, 60, 64, 69];
const Dm = [50, 62, 65, 69];
const E = [40, 59, 64, 68];
const D = [50, 62, 66, 69];
const Em = [52, 59, 64, 67];

describe("hearing notes in a spectrum", () => {
  it("finds an A from a 440 Hz tone", () => {
    const strengths = spectrumToNoteStrengths(spectrumOf([69]), SAMPLE_RATE, FFT_SIZE);
    const strongest = strengths.indexOf(Math.max(...strengths));
    expect(strongest).toBe(9);
  });
});

describe("ranking keys", () => {
  it("ranks C major first for the notes of the C major scale, leaning on C, E and G", () => {
    const strengths = [6, 0, 3, 0, 4, 3, 0, 5, 0, 3, 0, 2];
    expect(keyName(rankKeys(strengths)[0].key)).toBe("C major");
  });

  it("ranks all 24 keys", () => {
    expect(rankKeys([1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1])).toHaveLength(24);
  });
});

describe("choosing guesses", () => {
  it("gives only a best guess when it is a clear winner", () => {
    const ranked = [
      { key: { tonic: 7, mode: "major" as const }, score: 0.9 },
      { key: { tonic: 4, mode: "minor" as const }, score: 0.6 },
    ];
    expect(chooseGuesses(ranked)).toEqual({ best: ranked[0].key });
  });

  it("adds a second guess when it is a close call", () => {
    const ranked = [
      { key: { tonic: 7, mode: "major" as const }, score: 0.82 },
      { key: { tonic: 4, mode: "minor" as const }, score: 0.79 },
    ];
    expect(chooseGuesses(ranked)).toEqual({ best: ranked[0].key, second: ranked[1].key });
  });
});

describe("finding the key of a song", () => {
  it("finds C major from a C–F–G–C song", () => {
    expect(keyName(listenTo([C, F, G, C]).guesses()!.best)).toBe("C major");
  });

  it("finds G major from a G–C–D–G song", () => {
    expect(keyName(listenTo([G, C, D, G, Em, D]).guesses()!.best)).toBe("G major");
  });

  it("isn't fooled by the overtones of bright, buzzy instruments", () => {
    const BRIGHT = 10;
    expect(keyName(listenTo([G, C, D, G, Em, D], 10, BRIGHT).guesses()!.best)).toBe("G major");
    expect(keyName(listenTo([C, F, G, C, Am, G], 10, BRIGHT).guesses()!.best)).toBe("C major");
    expect(keyName(listenTo([Am, Dm, E, Am], 10, BRIGHT).guesses()!.best)).toBe("A minor");
  });

  it("finds A minor from an Am–Dm–E–Am song", () => {
    expect(keyName(listenTo([Am, Dm, E, Am]).guesses()!.best)).toBe("A minor");
  });

  it("has no answer when it heard nothing", () => {
    const finder = new KeyFinder(SAMPLE_RATE, FFT_SIZE);
    for (let i = 0; i < 50; i++) finder.addFrame(spectrumOf([60]), QUIET);
    expect(finder.guesses()).toBeNull();
  });

  it("still finds the key when a phone microphone hears the song only faintly", () => {
    // An iPhone microphone without automatic volume boost hears a laptop across the table at
    // about this level, well below what a laptop's own microphone hears.
    const FAINT = 0.004;
    expect(keyName(listenTo([G, C, D, G], 10, 4, FAINT).guesses()!.best)).toBe("G major");
  });

  it("ignores quiet gaps between loud parts of the song", () => {
    const finder = listenTo([Am, Dm, E, Am]);
    // Background hum during pauses, much quieter than the music: it must not pull toward C.
    for (let i = 0; i < 200; i++) finder.addFrame(spectrumOf([48, 60, 64, 67]), 0.004);
    expect(keyName(finder.guesses()!.best)).toBe("A minor");
  });

  it("has no answer from just a moment of sound", () => {
    expect(listenTo([C], 2).guesses()).toBeNull();
  });
});
