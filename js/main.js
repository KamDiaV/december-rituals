import "../scss/main.scss";
import { cookiePositions } from "./cookie-positions.js";
import { getNextDecoration } from "./decoration-utils.js";

const cookiesContainer = document.querySelector(".calendar__cookies");

const completedCookies = [];

function completeCookie(cookie) {
  if (cookie.classList.contains("cookie--completed")) {
    return;
  }

  const cookieIndex = Number(cookie.dataset.id) - 1;

  const decoration = getNextDecoration(
    cookieIndex,
    completedCookies
  );

  if (!decoration) {
    return;
  }

  cookie.classList.remove(
    "cookie--available",
    "cookie--opened"
  );

  cookie.classList.add("cookie--completed");

  cookie.style.setProperty(
    "--decoration-image",
    `url("${decoration.image}")`
  );

  cookie.setAttribute(
    "aria-label",
    `${decoration.alt}. Задание выполнено`
  );

  completedCookies.push({
    cookieIndex,
    decorationId: decoration.id,
  });
}

cookiePositions.forEach((position, index) => {
  const cookie = document.createElement("button");

  cookie.classList.add("cookie");
  cookie.type = "button";

  cookie.setAttribute("aria-label", `Печенье ${index + 1}`);

  cookie.dataset.id = index + 1;

  cookie.style.setProperty("--x", `${position.x}%`);
  cookie.style.setProperty("--y", `${position.y}%`);
  cookie.style.setProperty("--rotation", `${position.rotation}deg`);
  cookie.style.setProperty("--scale", position.scale);

  cookie.addEventListener("click", () => {
    if (cookie.classList.contains("cookie--completed")) {
      return;
    }
  
    modal.showModal();
  });

  cookiesContainer.append(cookie);
});

const modal = document.querySelector(".cookie-modal");
const modalClose = document.querySelector(".cookie-modal__close");

modalClose.addEventListener("click", () => {
  modal.close();
});