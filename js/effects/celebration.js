import { startLights } from "./lights.js";
import { startFrost } from "./frost.js";
import { startSnow } from "./snow.js";

let isCelebrationModalBound = false;

export function startCelebration({
  restore = false,
  showCongratulations = false,
  onCongratulationsClosed,
} = {}) {
  const calendarButton = document.querySelector(".calendar__button");
  const calendarLights = document.querySelector(".calendar__lights");
  const winterEffects = document.querySelector(".winter-effects");
  const snowContainer = document.querySelector(".winter-effects__snow");

  const modal = document.querySelector(".celebration-modal");
  const modalClose = document.querySelector(".celebration-modal__close");
  const modalButton = document.querySelector(".celebration-modal__button");
  const modalTitle = document.querySelector(".celebration-modal__title");
  const progressTitle = document.querySelector(".progress__title");

  if (
    !calendarButton ||
    !calendarLights ||
    !winterEffects ||
    !snowContainer ||
    !modal ||
    !modalClose ||
    !modalButton ||
    !modalTitle ||
    !progressTitle
  ) {
    return false;
  }

  calendarButton.hidden = true;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  startLights(calendarLights);

  function showCelebrationModal() {
    modal.showModal();
    modalTitle.focus();
  }

  function bindCelebrationModal() {
    if (isCelebrationModalBound) {
      return;
    }

    isCelebrationModalBound = true;

    modalClose.addEventListener("click", () => {
      modal.close();
    });

    modalButton.addEventListener("click", () => {
      modal.close();
    });

    modal.addEventListener("close", () => {
      progressTitle.focus();

      if (onCongratulationsClosed) {
        onCongratulationsClosed();
      }
    });
  }

  // Restore celebration
  if (restore) {
    winterEffects.hidden = false;
    winterEffects.classList.add("winter-effects--active");

    if (!reducedMotion) {
      startSnow(snowContainer);
    }

    if (showCongratulations) {
      bindCelebrationModal();
      showCelebrationModal();
    }

    return true;
  }

  bindCelebrationModal();

  // Reduced motion
  if (reducedMotion) {
    startFrost(winterEffects);
    showCelebrationModal();

    return true;
  }

  // Celebration sequence
  setTimeout(() => {
    startFrost(winterEffects);
  }, 1000);

  setTimeout(() => {
    startSnow(snowContainer);
  }, 3000);

  setTimeout(() => {
    showCelebrationModal();
  }, 6000);

  return true;
}