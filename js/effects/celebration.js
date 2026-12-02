import { startLights } from "./lights.js";
import { startFrost } from "./frost.js";
import { startSnow } from "./snow.js";

export function startCelebration({ restore = false } = {}) {
  const calendarButton = document.querySelector(".calendar__button");
  const calendarLights = document.querySelector(".calendar__lights");
  const winterEffects = document.querySelector(".winter-effects");
  const snowContainer = document.querySelector(".winter-effects__snow");

  const modal = document.querySelector(".celebration-modal");
  const modalClose = document.querySelector(".celebration-modal__close");
  const modalButton = document.querySelector(".celebration-modal__button");

  if (
    !calendarButton ||
    !calendarLights ||
    !winterEffects ||
    !snowContainer ||
    !modal ||
    !modalClose ||
    !modalButton
  ) {
    return false;
  }

  calendarButton.hidden = true;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  startLights(calendarLights);

  // Restore celebration
  if (restore) {
    winterEffects.hidden = false;
    winterEffects.classList.add("winter-effects--active");

    if (!reducedMotion) {
      startSnow(snowContainer);
    }

    return true;
  }

  // Modal event listeners
  modalClose.addEventListener("click", () => {
    modal.close();
  });

  modalButton.addEventListener("click", () => {
    modal.close();
  });

  // Reduced motion
  if (reducedMotion) {
    startFrost(winterEffects);
    modal.showModal();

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
    modal.showModal();
  }, 6000);

  return true;
}