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
  onProgress: (secondsSoFar: number) => void,
): Promise<Listening> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new ListenError(
      "This browser can't use the microphone here. Try an up-to-date Chrome or Safari, on a web address that starts with https.",
    );
  }

  // Create the audio context straight away, while the browser still counts this as part of
  // the tap. Safari otherwise starts it paused, and the app would hear only silence.
  const context = new AudioContext();
  void context.resume();

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      // Phone-call clean-up features would treat the music as noise, so turn them off.
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
  } catch {
    void context.close();
    throw new ListenError(
      "The app needs your permission to use the microphone. Allow it in your browser's settings, then tap Listen again.",
    );
  }

  const analyser = context.createAnalyser();
  try {
    analyser.fftSize = FFT_SIZE;
    analyser.smoothingTimeConstant = 0;
    context.createMediaStreamSource(stream).connect(analyser);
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
      onProgress(Math.min(secondsSoFar, seconds));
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
