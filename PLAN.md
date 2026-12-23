Status: agreed, not built

# Version one: find a song's key

A website, for one person, that finds a song's key so she can work out its chords by ear on the ukulele.
Words in **bold** are defined in `CONTEXT.md`.

## What it does

1. She opens the website on her phone or laptop and taps **Listen**. She plays the song out loud from another
   device; the app listens through the microphone for about 20–30 seconds.
2. It shows its **best guess** for the **key**, such as "G major". When it is unsure, it also shows a
   **second guess** she can tap to see that key's chords instead. A **Listen again** button starts over.
3. Below the key are its **key chords**: four **main chords** shown big and two **extra chords** shown smaller,
   each drawn as a ukulele **chord shape**. Tapping a chord plays its sound.
4. **Lower** and **Higher** buttons **transpose** the key and all six chords by one half step per tap.
   An **easy key** is marked with a star.

## Assumptions

- Standard ukulele tuning: G-C-E-A.
- Major and minor keys only.
- Works in an up-to-date browser on a phone or laptop; nothing to install.

## Not in version one

- Full chord-by-chord detection (in `IDEAS.md`).
- Saving songs, accounts, uploading audio files, pasting YouTube or Spotify links.
