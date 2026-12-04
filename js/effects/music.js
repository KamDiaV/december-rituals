const TRACK_PATH = "/assets/audio/silent-night.mp3";

const bundledTracks = import.meta.glob(
  "../../assets/audio/silent-night.mp3",
  {
    query: "?url",
    import: "default",
    eager: true,
  }
);

const trackUrl = Object.values(bundledTracks)[0] || TRACK_PATH;

const LABELS = {
  idle: "Включить музыку",
  paused: "Продолжить музыку",
  ended: "Включить музыку",
  playing: "Приостановить музыку",
};

let audio = null;
let phase = "idle";
const listeners = new Set();

function notify() {
  listeners.forEach((listener) => {
    listener(phase);
  });
}

function setPhase(nextPhase) {
  phase = nextPhase;
  notify();
}

function setInitialVolume(player) {
  try {
    let prototype = Object.getPrototypeOf(player);

    while (prototype) {
      const descriptor = Object.getOwnPropertyDescriptor(prototype, "volume");

      if (descriptor) {
        if (typeof descriptor.set === "function") {
          player.volume = 0.3;
        }

        return;
      }

      prototype = Object.getPrototypeOf(prototype);
    }
  } catch (error) {
    // Some browsers do not allow programmatic volume.
  }
}

function playSafely(player) {
  try {
    const pending = player.play();

    if (pending && typeof pending.catch === "function") {
      pending.catch(() => {
        if (phase === "playing") {
          setPhase(player.ended ? "ended" : "idle");
        }
      });
    }
  } catch (error) {
    setPhase("idle");
  }
}

function ensureAudio() {
  if (audio) {
    return audio;
  }

  audio = new Audio();
  audio.preload = "none";
  audio.loop = false;
  setInitialVolume(audio);
  audio.src = trackUrl;

  audio.addEventListener("play", () => {
    setPhase("playing");
  });

  audio.addEventListener("playing", () => {
    setPhase("playing");
  });

  audio.addEventListener("pause", () => {
    if (audio.ended) {
      setPhase("ended");
      return;
    }

    setPhase(audio.currentTime > 0 ? "paused" : "idle");
  });

  audio.addEventListener("ended", () => {
    setPhase("ended");
  });

  audio.addEventListener("error", () => {
    setPhase("idle");
  });

  return audio;
}

export function startMusic() {
  playSafely(ensureAudio());
}

export function toggleMusic() {
  const player = ensureAudio();

  if (phase === "playing") {
    try {
      player.pause();
    } catch (error) {
      setPhase("paused");
    }

    return;
  }

  if (phase === "ended") {
    try {
      player.currentTime = 0;
    } catch (error) {
      // Keep the ended state if the position cannot be reset.
    }
  }

  playSafely(player);
}

export function stopMusic() {
  if (!audio) {
    return;
  }

  try {
    audio.pause();
    audio.currentTime = 0;
  } catch (error) {
    // Playback is already stopped.
  }

  setPhase("idle");
}

export function bindMusicControl(button) {
  const onIcon = button.querySelector(".progress__music-icon--on");
  const offIcon = button.querySelector(".progress__music-icon--off");

  function render(state) {
    const playing = state === "playing";

    button.setAttribute("aria-pressed", playing ? "true" : "false");
    button.setAttribute("aria-label", LABELS[state] || LABELS.idle);

    if (onIcon) {
      onIcon.hidden = !playing;
    }

    if (offIcon) {
      offIcon.hidden = playing;
    }
  }

  listeners.add(render);
  render(phase);

  button.addEventListener("click", toggleMusic);
}
