import "../scss/main.scss";
import { cookiePositions } from "./cookie-positions.js";
import { decorations } from "./decorations.js";
import { getNextDecoration } from "./decoration-utils.js";
import { tasks } from "./tasks.js";
import { saveProgress, loadProgress } from "./storage.js";
import { startCelebration } from "./effects/celebration.js";

// DOM elements
const cookiesContainer = document.querySelector(".calendar__cookies");

const modal = document.querySelector(".cookie-modal");
const modalClose = document.querySelector(".cookie-modal__close");
const modalDate = document.querySelector(".cookie-modal__date");
const modalTitle = document.querySelector(".cookie-modal__title");
const modalIllustration = document.querySelector(".cookie-modal__illustration");
const modalFortune = document.querySelector(".cookie-modal__fortune");
const modalTask = document.querySelector(".cookie-modal__task");
const modalCategory = document.querySelector(".cookie-modal__category");
const modalDescription = document.querySelector(".cookie-modal__description");
const modalOpen = document.querySelector(".cookie-modal__open");
const modalComplete = document.querySelector(".cookie-modal__complete");

const progressText = document.querySelector(".progress__text");
const progressBar = document.querySelector(".progress__bar");
const calendarButton = document.querySelector(".calendar__button");

// State
const savedProgress = loadProgress();

const { openedCookies, completedCookies } = savedProgress;

let isCelebrated =
  savedProgress.isCelebrated &&
  completedCookies.length === tasks.length;

let selectedCookie = null;
let selectedTask = null;

// Save state
function saveState() {
  saveProgress(
    openedCookies,
    completedCookies,
    isCelebrated
  );
}

// Open cookie modal
function openCookieModal(cookie) {
  if (!cookie || cookie.classList.contains("cookie--completed")) {
    return;
  }

  const cookieIndex = Number(cookie.dataset.id) - 1;

  selectedCookie = cookie;
  selectedTask = tasks[cookieIndex];

  if (!selectedTask) {
    return;
  }

  modalDate.textContent = "Декабрьский ритуал";
  modalTitle.textContent = "Твоё печенье";

  modalIllustration.classList.remove(
    "cookie-modal__illustration--opened"
  );

  modalFortune.hidden = true;
  modalTask.hidden = true;

  modalOpen.hidden = false;
  modalComplete.hidden = true;

  if (openedCookies.has(cookieIndex)) {
    revealTask();
  }

  modal.showModal();
}

// Reveal task
function revealTask() {
  if (!selectedCookie || !selectedTask) {
    return;
  }

  const cookieIndex = Number(selectedCookie.dataset.id) - 1;

  openedCookies.add(cookieIndex);

  selectedCookie.classList.add("cookie--opened");

  selectedCookie.setAttribute(
    "aria-label",
    `Открытое печенье: ${selectedTask.title}`
  );

  modalTitle.textContent = selectedTask.title;
  modalFortune.textContent = selectedTask.fortune;
  modalCategory.textContent = selectedTask.category;
  modalDescription.textContent = selectedTask.task;

  modalIllustration.classList.add(
    "cookie-modal__illustration--opened"
  );

  modalFortune.hidden = false;
  modalTask.hidden = false;

  modalOpen.hidden = true;
  modalComplete.hidden = false;

  saveState();
}

// Apply decoration
function applyDecoration(cookie, decoration) {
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
}

// Complete cookie
function completeCookie(cookie) {
  if (!cookie || cookie.classList.contains("cookie--completed")) {
    return false;
  }

  const cookieIndex = Number(cookie.dataset.id) - 1;

  const decoration = getNextDecoration(
    cookieIndex,
    completedCookies
  );

  if (!decoration) {
    return false;
  }

  applyDecoration(cookie, decoration);

  openedCookies.delete(cookieIndex);

  completedCookies.push({
    cookieIndex,
    decorationId: decoration.id,
  });

  saveState();

  return true;
}

// Update progress
function updateProgress() {
  const completedCount = completedCookies.length;
  const totalTasks = tasks.length;

  progressText.textContent =
    `Выполнено ${completedCount} из ${totalTasks} заданий`;

  progressBar.max = totalTasks;
  progressBar.value = completedCount;

  calendarButton.hidden =
    completedCount !== totalTasks || isCelebrated;
}

// Complete task
function completeTask() {
  if (!selectedCookie || !selectedTask || modalComplete.hidden) {
    return;
  }

  const isCompleted = completeCookie(selectedCookie);

  if (!isCompleted) {
    return;
  }

  updateProgress();

  modal.close();
}

// Restore cookie state
function restoreCookieState(cookie, cookieIndex) {
  const completedCookie = completedCookies.find(
    (item) => item.cookieIndex === cookieIndex
  );

  if (completedCookie) {
    const decoration = decorations.find(
      (item) => item.id === completedCookie.decorationId
    );

    if (decoration) {
      applyDecoration(cookie, decoration);
      return;
    }
  }

  if (openedCookies.has(cookieIndex)) {
    cookie.classList.add("cookie--opened");

    cookie.setAttribute(
      "aria-label",
      `Открытое печенье: ${tasks[cookieIndex].title}`
    );
  }
}

// Celebrate
function celebrate() {
  if (
    isCelebrated ||
    completedCookies.length !== tasks.length
  ) {
    return;
  }

  const isStarted = startCelebration();

  if (!isStarted) {
    return;
  }

  isCelebrated = true;

  saveState();
  updateProgress();
}

// Render cookies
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

  restoreCookieState(cookie, index);

  cookie.addEventListener("click", () => {
    openCookieModal(cookie);
  });

  cookiesContainer.append(cookie);
});

// Event listeners
modalClose.addEventListener("click", () => {
  modal.close();
});

modalOpen.addEventListener("click", revealTask);

modalComplete.addEventListener("click", completeTask);

modal.addEventListener("close", () => {
  selectedCookie = null;
  selectedTask = null;
});

calendarButton.addEventListener("click", celebrate);

// Initialize progress
updateProgress();

// Restore celebration
if (isCelebrated) {
  startCelebration({ restore: true });
}