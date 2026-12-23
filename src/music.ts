// Music facts for the app: keys, key chords, transposing and ukulele chord shapes.
// Notes are numbered 0–11 starting from C (0 = C, 1 = C♯, … 11 = B).

export type Mode = "major" | "minor";
export interface Key {
  tonic: number;
  mode: Mode;
}

export type Quality = "major" | "minor";
export interface Chord {
  root: number;
  quality: Quality;
}

/** Frets for the G, C, E and A strings, in that order. 0 means the open string. */
export type Shape = readonly [number, number, number, number];

const NOTE_NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

const mod12 = (n: number) => ((n % 12) + 12) % 12;

export function noteName(note: number): string {
  return NOTE_NAMES[mod12(note)];
}

export function keyName(key: Key): string {
  return `${noteName(key.tonic)} ${key.mode}`;
}

export function chordName(chord: Chord): string {
  return noteName(chord.root) + (chord.quality === "minor" ? "m" : "");
}

const chord = (root: number, quality: Quality): Chord => ({ root: mod12(root), quality });

/**
 * The four main and two extra key chords. A minor key gets the same six chords as the
 * major key three half steps above it (E minor and G major share them), led by its own chord.
 */
export function keyChords(key: Key): { main: Chord[]; extra: Chord[] } {
  const t = key.tonic;
  if (key.mode === "major") {
    return {
      main: [chord(t, "major"), chord(t + 5, "major"), chord(t + 7, "major"), chord(t + 9, "minor")],
      extra: [chord(t + 2, "minor"), chord(t + 4, "minor")],
    };
  }
  return {
    main: [chord(t, "minor"), chord(t + 8, "major"), chord(t + 3, "major"), chord(t + 10, "major")],
    extra: [chord(t + 5, "minor"), chord(t + 7, "minor")],
  };
}

export function transpose(key: Key, halfSteps: number): Key {
  return { tonic: mod12(key.tonic + halfSteps), mode: key.mode };
}

const EASY_MAJOR_TONICS = new Set([0, 7, 5, 9, 2]); // C, G, F, A, D

export function isEasyKey(key: Key): boolean {
  const majorTonic = key.mode === "major" ? key.tonic : mod12(key.tonic + 3);
  return EASY_MAJOR_TONICS.has(majorTonic);
}

const MAJOR_SHAPES: Shape[] = [
  [0, 0, 0, 3], // C
  [1, 1, 1, 4], // C♯
  [2, 2, 2, 0], // D
  [0, 3, 3, 1], // E♭
  [1, 4, 0, 2], // E
  [2, 0, 1, 0], // F
  [3, 1, 2, 1], // F♯
  [0, 2, 3, 2], // G
  [1, 3, 4, 3], // A♭
  [2, 1, 0, 0], // A
  [3, 2, 1, 1], // B♭
  [4, 3, 2, 2], // B
];

const MINOR_SHAPES: Shape[] = [
  [0, 3, 3, 3], // Cm
  [1, 1, 0, 4], // C♯m
  [2, 2, 1, 0], // Dm
  [3, 3, 2, 1], // E♭m
  [0, 4, 3, 2], // Em
  [1, 0, 1, 3], // Fm
  [2, 1, 2, 0], // F♯m
  [0, 2, 3, 1], // Gm
  [1, 3, 4, 2], // G♯m
  [2, 0, 0, 0], // Am
  [3, 1, 1, 1], // B♭m
  [4, 2, 2, 2], // Bm
];

export function chordShape(c: Chord): Shape {
  return (c.quality === "major" ? MAJOR_SHAPES : MINOR_SHAPES)[mod12(c.root)];
}

// Standard re-entrant tuning: G4, C4, E4, A4.
const OPEN_STRINGS = [
  { note: 7, frequency: 392.0 },
  { note: 0, frequency: 261.63 },
  { note: 4, frequency: 329.63 },
  { note: 9, frequency: 440.0 },
];

/** The note (0–11) each string plays in this shape. */
export function shapeNotes(shape: Shape): number[] {
  return shape.map((fret, i) => mod12(OPEN_STRINGS[i].note + fret));
}

/** The pitch in hertz each string plays in this shape. */
export function stringFrequencies(shape: Shape): number[] {
  return shape.map((fret, i) => OPEN_STRINGS[i].frequency * 2 ** (fret / 12));
}
