import "./style.css";
import { chordDiagram } from "./chordDiagram";
import type { Guesses } from "./keyFinder";
import { ListenError, type Listening, startListening } from "./listen";
import { type Chord, type Key, chordName, chordShape, isEasyKey, keyChords, keyName, transpose } from "./music";
import { strum } from "./strum";

const LISTEN_SECONDS = 25;

/** Which of the key guesses she is looking at. */
type Choice = "best" | "second";

type Screen =
  | { kind: "start"; message?: string }
  | { kind: "listening"; secondsSoFar: number }
  | { kind: "result"; guesses: Guesses; chosen: Choice; halfSteps: number };

let screen: Screen = { kind: "start" };
let listening: Listening | undefined;
/** Set when Done listening is tapped before the microphone is ready. */
let finishSoon = false;
const app = document.querySelector<HTMLDivElement>("#app")!;

function show(next: Screen): void {
  screen = next;
  app.innerHTML = render(screen);
}

function render(s: Screen): string {
  switch (s.kind) {
    case "start":
      return `
        ${s.message ? `<p class="message">${s.message}</p>` : ""}
        <p class="hint">Play the song out loud from another device, like your laptop or a speaker,
          then tap <strong>Listen</strong>. Keep the music going for about ${LISTEN_SECONDS} seconds.</p>
        <button class="primary" data-action="listen">🎤 Listen</button>`;

    case "listening":
      return `
        <p class="status">${countdownText(s.secondsSoFar)}</p>
        <div class="progress"><div style="width:${countdownPercent(s.secondsSoFar)}%"></div></div>
        <p class="debug-mic" style="font:12px monospace;word-break:break-all"></p>
        <button data-action="finish">Done listening</button>`;

    case "result":
      return renderResult(s.guesses, s.chosen, s.halfSteps);
  }
}

const countdownText = (secondsSoFar: number) => `Listening… ${Math.ceil(LISTEN_SECONDS - secondsSoFar)} s`;
const countdownPercent = (secondsSoFar: number) => Math.round((secondsSoFar / LISTEN_SECONDS) * 100);

/** Update only the countdown, so the Done listening button stays put and can't miss a tap. */
function updateCountdown(secondsSoFar: number): void {
  app.querySelector(".status")!.textContent = countdownText(secondsSoFar);
  app.querySelector<HTMLDivElement>(".progress div")!.style.width = `${countdownPercent(secondsSoFar)}%`;
}

function renderResult(guesses: Guesses, chosen: Choice, halfSteps: number): string {
  const found = chosen === "second" && guesses.second ? guesses.second : guesses.best;
  const key = transpose(found, halfSteps);
  const chords = keyChords(key);

  const guessButton = (which: Choice, k: Key) =>
    `<button class="guess ${which === chosen ? "chosen" : ""}" data-action="choose-${which}">${keyName(k)}</button>`;

  const moved =
    halfSteps === 0
      ? "Original key"
      : `Moved ${halfSteps > 0 ? "up" : "down"} ${Math.abs(halfSteps)} half step${Math.abs(halfSteps) === 1 ? "" : "s"}
         from ${keyName(found)} · <button class="link" data-action="reset">Back to original</button>`;

  return `
    <section class="guesses">
      ${
        guesses.second
          ? `<p class="label">Best guess, or maybe the second guess. Tap one to see its chords:</p>
             <div class="guess-row">${guessButton("best", guesses.best)}${guessButton("second", guesses.second)}</div>`
          : `<p class="label">Best guess</p>`
      }
    </section>

    <section class="key">
      <h2>${keyName(key)} ${isEasyKey(key) ? `<span class="easy">⭐ easy on ukulele</span>` : ""}</h2>
      <p class="moved">${moved}</p>
      <div class="transpose">
        <button data-action="lower">▼ Lower</button>
        <button data-action="higher">▲ Higher</button>
      </div>
    </section>

    <section>
      <p class="label">Main chords. Tap to hear:</p>
      <div class="chords main">${chords.main.map((c) => chordCard(c, key)).join("")}</div>
      <p class="label">Extra chords</p>
      <div class="chords extra">${chords.extra.map((c) => chordCard(c, key)).join("")}</div>
    </section>

    <button data-action="listen">🎤 Listen again</button>`;
}

function chordCard(chord: Chord, key: Key): string {
  return `<button class="chord" data-action="strum" data-root="${chord.root}" data-quality="${chord.quality}">
      <span class="name">${chordName(chord, key)}</span>${chordDiagram(chordShape(chord))}</button>`;
}

async function listen(): Promise<void> {
  show({ kind: "listening", secondsSoFar: 0 });
  finishSoon = false;
  try {
    listening = await startListening(LISTEN_SECONDS, (secondsSoFar, debug) => {
      if (screen.kind === "listening") updateCountdown(secondsSoFar);
      const debugLine = app.querySelector(".debug-mic"); // [DEBUG-mic]
      if (debugLine && debug) debugLine.textContent = debug; // [DEBUG-mic]
    });
    if (finishSoon) listening.finish();
    const guesses = await listening.result;
    show(
      guesses
        ? { kind: "result", guesses, chosen: "best", halfSteps: 0 }
        : {
            kind: "start",
            message:
              "I couldn't hear the song clearly. Turn the volume up, move the devices closer together, and try again.",
          },
    );
  } catch (error) {
    show({
      kind: "start",
      message: error instanceof ListenError ? error.message : "Something went wrong while listening. Please try again.",
    });
  } finally {
    listening = undefined;
  }
}

app.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLElement>("[data-action]");
  if (!button) return;
  const action = button.dataset.action;

  if (action === "listen") return void listen();
  if (action === "finish") {
    finishSoon = true;
    return listening?.finish();
  }
  if (action === "strum") {
    const { root, quality } = button.dataset;
    return strum(chordShape({ root: Number(root), quality: quality as Chord["quality"] }));
  }

  if (screen.kind !== "result") return;
  if (action === "lower") show({ ...screen, halfSteps: screen.halfSteps - 1 });
  if (action === "higher") show({ ...screen, halfSteps: screen.halfSteps + 1 });
  if (action === "reset") show({ ...screen, halfSteps: 0 });
  // Switching guesses starts that key from its original position.
  if (action === "choose-best") show({ ...screen, chosen: "best", halfSteps: 0 });
  if (action === "choose-second") show({ ...screen, chosen: "second", halfSteps: 0 });
});

show(screen);
