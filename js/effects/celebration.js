import { startLights } from "./lights.js";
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

  function showEvening({ immediate = false } = {}) {
    if (immediate) {
      document.documentElement.classList.add("is-celebrated");
    }

    document.body.classList.add("is-celebrated");
  }

  function showSnow() {
    if (reducedMotion) {
      return;
    }

    winterEffects.hidden = false;
    startSnow(snowContainer);
  }

  if (restore) {
    showEvening({ immediate: true });
    startLights(calendarLights);
    showSnow();

    if (showCongratulations) {
      bindCelebrationModal();
      showCelebrationModal();
    }

    return true;
  }

  bindCelebrationModal();

  if (reducedMotion) {
    showEvening({ immediate: true });
    startLights(calendarLights);
    showCelebrationModal();

    return true;
  }

  showEvening();

  setTimeout(() => {
    startLights(calendarLights);
  }, 1000);

  setTimeout(() => {
    showSnow();
  }, 2000);

  setTimeout(() => {
    showCelebrationModal();
  }, 4000);

  return true;
}
