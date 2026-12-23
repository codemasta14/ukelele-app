import { describe, expect, it } from "vitest";
import {
  type Chord,
  type Key,
  chordName,
  chordShape,
  isEasyKey,
  keyChords,
  keyName,
  shapeNotes,
  stringFrequencies,
  transpose,
} from "./music";

const G_MAJOR: Key = { tonic: 7, mode: "major" };
const E_MINOR: Key = { tonic: 4, mode: "minor" };

const names = (chords: Chord[], key: Key) => chords.map((c) => chordName(c, key));

describe("key names", () => {
  it("names major and minor keys", () => {
    expect(keyName(G_MAJOR)).toBe("G major");
    expect(keyName(E_MINOR)).toBe("E minor");
    expect(keyName({ tonic: 3, mode: "major" })).toBe("E♭ major");
    expect(keyName({ tonic: 6, mode: "minor" })).toBe("F♯ minor");
  });
});

describe("key chords", () => {
  it("gives the four main and two extra chords of a major key", () => {
    const chords = keyChords(G_MAJOR);
    expect(names(chords.main, G_MAJOR)).toEqual(["G", "C", "D", "Em"]);
    expect(names(chords.extra, G_MAJOR)).toEqual(["Am", "Bm"]);
  });

  it("gives a minor key the same chords as the major key that shares them", () => {
    const chords = keyChords(E_MINOR);
    expect(names(chords.main, E_MINOR)).toEqual(["Em", "C", "G", "D"]);
    expect(names(chords.extra, E_MINOR)).toEqual(["Am", "Bm"]);
  });

  it("spells notes the way musicians write them in each key", () => {
    expect(keyName({ tonic: 1, mode: "major" })).toBe("D♭ major");
    expect(keyName({ tonic: 8, mode: "minor" })).toBe("G♯ minor");
    const aFlat: Key = { tonic: 8, mode: "major" };
    expect(keyChords(aFlat).main.map((c) => chordName(c, aFlat))).toEqual(["A♭", "D♭", "E♭", "Fm"]);
    const gSharpMinor: Key = { tonic: 8, mode: "minor" };
    expect(keyChords(gSharpMinor).main.map((c) => chordName(c, gSharpMinor))).toEqual(["G♯m", "E", "B", "F♯"]);
  });

  it("works for a key that needs flats", () => {
    const bFlat: Key = { tonic: 10, mode: "major" };
    const chords = keyChords(bFlat);
    expect(names(chords.main, bFlat)).toEqual(["B♭", "E♭", "F", "Gm"]);
    expect(names(chords.extra, bFlat)).toEqual(["Cm", "Dm"]);
  });
});

describe("transpose", () => {
  it("moves a key up and down by half steps", () => {
    expect(transpose(G_MAJOR, 1)).toEqual({ tonic: 8, mode: "major" });
    expect(transpose(G_MAJOR, -2)).toEqual({ tonic: 5, mode: "major" });
  });

  it("wraps around the twelve notes", () => {
    expect(transpose({ tonic: 11, mode: "major" }, 1)).toEqual({ tonic: 0, mode: "major" });
    expect(transpose({ tonic: 0, mode: "minor" }, -1)).toEqual({ tonic: 11, mode: "minor" });
    expect(transpose(G_MAJOR, 12)).toEqual(G_MAJOR);
  });
});

describe("easy keys", () => {
  it("marks C, G, F, A and D major and their matching minor keys", () => {
    for (const tonic of [0, 7, 5, 9, 2]) {
      expect(isEasyKey({ tonic, mode: "major" })).toBe(true);
    }
    for (const tonic of [9, 4, 2, 6, 11]) {
      expect(isEasyKey({ tonic, mode: "minor" })).toBe(true);
    }
  });

  it("does not mark awkward keys", () => {
    expect(isEasyKey({ tonic: 3, mode: "major" })).toBe(false);
    expect(isEasyKey({ tonic: 4, mode: "major" })).toBe(false);
    expect(isEasyKey({ tonic: 8, mode: "minor" })).toBe(false);
  });
});

describe("chord shapes", () => {
  const allChords: Chord[] = [];
  for (let root = 0; root < 12; root++) {
    allChords.push({ root, quality: "major" }, { root, quality: "minor" });
  }

  it.each(allChords.map((c) => [chordName(c), c] as const))(
    "%s shape plays exactly the notes of the chord",
    (_name, chord) => {
      const third = chord.quality === "major" ? 4 : 3;
      const expected = new Set([chord.root, (chord.root + third) % 12, (chord.root + 7) % 12]);
      expect(new Set(shapeNotes(chordShape(chord)))).toEqual(expected);
    },
  );

  it("uses the familiar C shape", () => {
    expect(chordShape({ root: 0, quality: "major" })).toEqual([0, 0, 0, 3]);
  });

  it("turns a shape into string pitches in standard G-C-E-A tuning", () => {
    const [g, c, e, a] = stringFrequencies([0, 0, 0, 0]);
    expect(g).toBeCloseTo(392.0, 0);
    expect(c).toBeCloseTo(261.63, 0);
    expect(e).toBeCloseTo(329.63, 0);
    expect(a).toBeCloseTo(440.0, 0);
    expect(stringFrequencies([0, 0, 0, 3])[3]).toBeCloseTo(523.25, 0);
  });
});
