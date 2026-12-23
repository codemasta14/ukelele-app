# Ukulele chord finder

An app that helps one person learn songs on the ukulele when no chord sheet exists: it listens to a song,
tells her its key, and shows the chords that usually go with that key so she can find the rest by ear.

## Language

**Key**:
The musical home of a song, such as G major or A minor, which the app works out by listening.
_Avoid_: scale, tonality

**Listening**:
The app hearing a song through the microphone while she plays it out loud from another device.
_Avoid_: recording, uploading

**Key chords**:
The six chords the app offers for a **Key**, as a starting point rather than the song's actual chords in order.
They are four **main chords** (for G major: G, C, D, Em) shown big, and two **extra chords** (Am, Bm) shown smaller.
The seventh, rarely used chord of the key is left out.
_Avoid_: suggested chords, song chords

**Chord shape**:
Where the fingers go on the ukulele to play a chord, shown as a diagram and playable as a sound.
_Avoid_: fingering, chord chart

**Transpose**:
Move the key and every key chord up or down, one half step per tap, so the song suits her singing range.
_Avoid_: shift, change key

**Easy key**:
A key whose chords are mostly simple shapes on the ukulele (C, G, F, A, D and their matching minor keys),
marked with a star so she can pick a key that suits both her voice and her fingers.
_Avoid_: beginner key, simple key

**Best guess**:
The **Key** the app thinks most likely after **Listening**. Always shown.
_Avoid_: result, answer

**Second guess**:
Another likely **Key**, shown only when the app is unsure (often a key that shares the best guess's chords,
such as E minor for G major). She can tap it to see its **Key chords**, or listen again.
_Avoid_: alternative, runner-up

## Relationships

- A song has one **Key**
- A **Key** has a small set of **Key chords**
- Each **Key chord** has a **Chord shape**
- **Transpose** changes the **Key**, and with it every **Key chord**

## Flagged ambiguities

- "Figure out the chords" first meant full chord-by-chord detection. Resolved: version one finds the **Key**
  and offers **Key chords**; full detection is saved in `IDEAS.md`.
