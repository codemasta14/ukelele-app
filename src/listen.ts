// Listening: hears the song through the microphone and feeds what it hears to the KeyFinder.

import { type Guesses, KeyFinder } from "./keyFinder";

const FFT_SIZE = 8192;
const MOMENT_MS = 100;

export class ListenError extends Error {}

export interface Listening {
  /** Resolves with the guesses, or null if the song couldn't be heard clearly. */
  result: Promise<Guesses | null>;
  /** Stop early and use what has been heard so far. */
  finish(): void;
}

export async function startListening(
  seconds: number,
  onProgress: (secondsSoFar: number, debug?: string) => void, // [DEBUG-mic]
): Promise<Listening> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new ListenError(
      "This browser can't use the microphone here. Try an up-to-date Chrome or Safari, on a web address that starts with https.",
    );
  }

  // Start an audio context straight away, while the browser still counts this as part of the
  // tap. Safari otherwise refuses to start audio later, and the app would hear only silence.
  const unlock = new AudioContext();
  void unlock.resume();

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      // Phone-call clean-up features would treat the music as noise, so turn those off. Automatic
      // volume stays on: without it an iPhone hears music from another device too faintly.
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true },
    });
  } catch {
    void unlock.close();
    throw new ListenError(
      "The app needs your permission to use the microphone. Allow it in your browser's settings, then tap Listen again.",
    );
  }

  // On iPhones, an audio context made before the microphone switched on hears only silence, so
  // make the one we listen with now. Once the microphone is on, the browser lets it start.
  void unlock.close();
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  try {
    analyser.fftSize = FFT_SIZE;
    analyser.smoothingTimeConstant = 0;
    context.createMediaStreamSource(stream).connect(analyser);
    // Safari only runs sound that ends at the speaker, so send it there, turned all the way down.
    const mute = context.createGain();
    mute.gain.value = 0;
    analyser.connect(mute).connect(context.destination);
    await context.resume();
  } catch (error) {
    // Never leave the microphone switched on if setting up fails.
    stream.getTracks().forEach((track) => track.stop());
    void context.close();
    throw error;
  }

  const finder = new KeyFinder(context.sampleRate, FFT_SIZE);
  const spectrum = new Float32Array(analyser.frequencyBinCount);
  const wave = new Float32Array(analyser.fftSize);
  const startedAt = performance.now();
  let peakRms = 0; // [DEBUG-mic]
  let loudCount = 0; // [DEBUG-mic]

  let finish!: () => void;
  const result = new Promise<Guesses | null>((resolve) => {
    let done = false;
    const timer = setInterval(() => {
      analyser.getFloatFrequencyData(spectrum);
      analyser.getFloatTimeDomainData(wave);
      let sumOfSquares = 0;
      for (const sample of wave) sumOfSquares += sample * sample;
      finder.addFrame(spectrum, Math.sqrt(sumOfSquares / wave.length));

      const secondsSoFar = (performance.now() - startedAt) / 1000;
      // [DEBUG-mic] temporary readout of what the microphone hears
      const rms = Math.sqrt(sumOfSquares / wave.length);
      peakRms = Math.max(peakRms, rms); // [DEBUG-mic]
      if (rms >= 0.01) loudCount++; // [DEBUG-mic]
      const settings = stream.getAudioTracks()[0]?.getSettings() ?? {}; // [DEBUG-mic]
      onProgress(Math.min(secondsSoFar, seconds), `level ${rms.toFixed(4)} · peak ${peakRms.toFixed(4)} · loud moments ${loudCount} · ${context.state} · ${context.sampleRate} Hz · track ${stream.getAudioTracks()[0]?.readyState}/${stream.getAudioTracks()[0]?.muted ? "muted" : "unmuted"} · agc ${String(settings.autoGainControl)}`); // [DEBUG-mic]
      if (secondsSoFar >= seconds) finish();
    }, MOMENT_MS);

    finish = () => {
      if (done) return;
      done = true;
      clearInterval(timer);
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
      resolve(finder.guesses());
    };
  });

  return { result, finish };
}
