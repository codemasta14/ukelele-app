// Plays a chord shape as a gentle ukulele-like strum.
// Each string is a "plucked string" sound (the Karplus–Strong method): a short burst of noise
// that is repeatedly smoothed, which naturally sounds like a string that rings and fades.

import { type Shape, stringFrequencies } from "./music";

const RING_SECONDS = 1.8;
const STRUM_GAP_SECONDS = 0.03;

let context: AudioContext | undefined;

function pluck(ctx: AudioContext, frequency: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * RING_SECONDS), ctx.sampleRate);
  const out = buffer.getChannelData(0);
  const period = Math.round(ctx.sampleRate / frequency);
  for (let i = 0; i < out.length; i++) {
    out[i] = i < period ? Math.random() * 2 - 1 : 0.498 * (out[i - period] + out[i - period + 1]);
  }
  return buffer;
}

export function strum(shape: Shape): void {
  context ??= new AudioContext();
  const ctx = context;
  void ctx.resume();
  const volume = ctx.createGain();
  volume.gain.value = 0.25;
  volume.connect(ctx.destination);

  stringFrequencies(shape).forEach((frequency, i) => {
    const source = ctx.createBufferSource();
    source.buffer = pluck(ctx, frequency);
    source.connect(volume);
    source.start(ctx.currentTime + i * STRUM_GAP_SECONDS);
  });
}
