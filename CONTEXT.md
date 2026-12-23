# Ukulele chord finder

An app that helps one person learn songs on the ukulele when no chord sheet exists: it listens to a song,
tells her its key, and shows the chords that usually go with that key so she can find the rest by ear.

## Language

**Key**:
The musical home of a song, such as G major or A minor, which the app works out by listening.
_Avoid_: scale, tonality

**Key chords**:
The handful of chords that songs in a given key most often use (for G major: G, C, D, Em).
The app offers these as a starting point, not as the song's actual chords in order.
_Avoid_: suggested chords, song chords

**Chord shape**:
Where the fingers go on the ukulele to play a chord, shown as a diagram and playable as a sound.
_Avoid_: fingering, chord chart

**Transpose**:
Move the key and every key chord up or down by the same number of steps, so the song suits her singing range.
_Avoid_: shift, change key

## Relationships

- A song has one **Key**
- A **Key** has a small set of **Key chords**
- Each **Key chord** has a **Chord shape**
- **Transpose** changes the **Key**, and with it every **Key chord**

## Flagged ambiguities

- "Figure out the chords" first meant full chord-by-chord detection. Resolved: version one finds the **Key**
  and offers **Key chords**; full detection is saved in `IDEAS.md`.
