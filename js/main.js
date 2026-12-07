import { inject } from "@vercel/analytics";
import "../scss/main.scss";
import { cookiePositions } from "./cookie-positions.js";
import { decorations } from "./decorations.js";
import { getNextDecoration } from "./decoration-utils.js";
import { tasks } from "./tasks.js";
import { saveProgress, loadProgress, clearProgress, getActiveCompletions } from "./storage.js";
import { startCelebration } from "./effects/celebration.js";
import { bindMusicControl, startMusic, stopMusic } from "./effects/music.js";

inject();

// DOM elements
const cookiesContainer = document.querySelector(".calendar__cookies");

const modal = document.querySelector(".cookie-modal");
const modalClose = document.querySelector(".cookie-modal__close");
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
const restartButton = document.querySelector(".progress__restart");
const musicButton = document.querySelector(".progress__music");

const resetModal = document.querySelector(".reset-modal");
const resetModalClose = document.querySelector(".reset-modal .cookie-modal__close");
const resetConfirm = document.querySelector(".reset-modal__confirm");
const resetCancel = document.querySelector(".reset-modal__cancel");
const resetError = document.querySelector(".reset-modal__error");

const decorationModal = document.querySelector(".decoration-modal");
const decorationModalClose = document.querySelector(".decoration-modal .cookie-modal__close");
const decorationModalTitle = document.querySelector(".decoration-modal .cookie-modal__title");
const decorationModalImage = document.querySelector(".decoration-modal__image");
const decorationModalName = document.querySelector(".decoration-modal__name");
const decorationModalDescription = document.querySelector(".decoration-modal__description");
const decorationModalTaskTitle = document.querySelector(".decoration-modal__task-title");
const decorationModalTaskText = document.querySelector(".decoration-modal__task-text");
const decorationModalButton = document.querySelector(".decoration-modal__button");
const decorationModalUndo = document.querySelector(".decoration-modal__undo");
const decorationModalError = document.querySelector(".decoration-modal__error");

// State
const savedProgress = loadProgress();

const { openedCookies, completedCookies } = savedProgress;

let isCelebrated =
  savedProgress.isCelebrated &&
  getActiveCompletions(completedCookies).length === tasks.length;

let hasSeenCongratulations =
  isCelebrated &&
  savedProgress.hasSeenCongratulations === true;

if (isCelebrated) {
  document.documentElement.classList.add("is-celebrated");
  document.body.classList.add("is-celebrated");
} else {
  document.documentElement.classList.remove("is-celebrated");
}

let selectedCookie = null;
let selectedTask = null;
let decorationModalCookie = null;
let decorationModalFocusAfterClose = "ornament";
let taskModalReturnCookie = null;

// Save state
function saveState() {
  return saveProgress(
    openedCookies,
    completedCookies,
    isCelebrated,
    hasSeenCongratulations
  );
}

function markCongratulationsSeen() {
  if (hasSeenCongratulations) {
    return;
  }

  hasSeenCongratulations = true;
  saveState();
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
  modalTitle.focus();
}

function markCookieOpened(cookie, task) {
  cookie.classList.add("cookie--opened");

  cookie.setAttribute(
    "aria-label",
    `Открытое печенье: ${task.title}`
  );
}

// Reveal task
function revealTask() {
  if (!selectedCookie || !selectedTask) {
    return;
  }

  const cookieIndex = Number(selectedCookie.dataset.id) - 1;

  openedCookies.add(cookieIndex);

  markCookieOpened(selectedCookie, selectedTask);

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

  if (modal.open) {
    modalTitle.focus();
  }
}

// Apply decoration
function applyDecoration(cookie, decoration, task) {
  cookie.classList.remove("cookie--opened");

  cookie.classList.add("cookie--completed");

  cookie.style.setProperty(
    "--decoration-image",
    `url("${decoration.image}")`
  );

  cookie.tabIndex = 0;
  cookie.removeAttribute("aria-disabled");

  const name = decoration.name;
  const taskTitle = task && task.title;

  cookie.setAttribute(
    "aria-label",
    taskTitle
      ? `${name}. Задание «${taskTitle}» выполнено`
      : `${name}. Задание выполнено`
  );
}

function openDecorationModal(cookie, focusAfterClose = "ornament") {
  const cookieIndex = Number(cookie.dataset.id) - 1;
  const completedCookie = getActiveCompletions(completedCookies).find(
    (item) => item.cookieIndex === cookieIndex
  );

  if (!completedCookie) {
    return false;
  }

  const decoration = decorations.find(
    (item) => item.id === completedCookie.decorationId
  );
  const task = tasks[cookieIndex];

  if (!decoration || !task || modal.open || decorationModal.open) {
    return false;
  }

  decorationModalImage.src = decoration.image;
  decorationModalImage.alt = "";
  decorationModalName.textContent = decoration.name;
  decorationModalDescription.textContent = decoration.description;
  decorationModalTaskTitle.textContent = task.title;
  decorationModalTaskText.textContent = task.task;
  decorationModalCookie = cookie;
  decorationModalFocusAfterClose = focusAfterClose;
  decorationModalUndo.hidden = isCelebrated;
  decorationModalError.hidden = true;

  decorationModal.showModal();
  decorationModalTitle.focus();

  return true;
}

// Complete cookie
function restoreOpenedCookie(cookie, cookieIndex) {
  cookie.classList.remove("cookie--completed");
  cookie.style.removeProperty("--decoration-image");
  cookie.tabIndex = 0;
  cookie.removeAttribute("aria-disabled");

  markCookieOpened(cookie, tasks[cookieIndex]);
}

function completeCookie(cookie) {
  if (!cookie || cookie.classList.contains("cookie--completed")) {
    return false;
  }

  const cookieIndex = Number(cookie.dataset.id) - 1;
  const existing = completedCookies.find(
    (item) => item.cookieIndex === cookieIndex
  );

  if (existing && existing.undone !== true) {
    return false;
  }

  const wasOpened = openedCookies.has(cookieIndex);

  if (existing) {
    delete existing.undone;
    openedCookies.delete(cookieIndex);

    const decoration = decorations.find(
      (item) => item.id === existing.decorationId
    );

    if (!decoration) {
      existing.undone = true;

      if (wasOpened) {
        openedCookies.add(cookieIndex);
      }

      return false;
    }

    applyDecoration(cookie, decoration, tasks[cookieIndex]);

    if (!saveState()) {
      existing.undone = true;
      openedCookies.add(cookieIndex);
      restoreOpenedCookie(cookie, cookieIndex);

      return false;
    }

    return true;
  }

  const decoration = getNextDecoration(
    cookieIndex,
    completedCookies
  );

  if (!decoration) {
    return false;
  }

  const record = {
    cookieIndex,
    decorationId: decoration.id,
  };

  completedCookies.push(record);
  openedCookies.delete(cookieIndex);
  applyDecoration(cookie, decoration, tasks[cookieIndex]);

  if (!saveState()) {
    completedCookies.pop();

    if (wasOpened) {
      openedCookies.add(cookieIndex);
      restoreOpenedCookie(cookie, cookieIndex);
    } else {
      cookie.classList.remove("cookie--completed", "cookie--opened");
      cookie.style.removeProperty("--decoration-image");
      cookie.setAttribute("aria-label", `Печенье ${cookieIndex + 1}`);
    }

    return false;
  }

  return true;
}

// Update progress
function updateProgress() {
  const completedCount = getActiveCompletions(completedCookies).length;
  const totalTasks = tasks.length;

  progressText.textContent =
    `Выполнено ${completedCount} из ${totalTasks} заданий`;

  progressBar.max = totalTasks;
  progressBar.value = completedCount;

  calendarButton.hidden =
    completedCount !== totalTasks || isCelebrated;

  restartButton.hidden = !isCelebrated;
  musicButton.hidden = !isCelebrated;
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

  const completedCookie = selectedCookie;

  taskModalReturnCookie = null;
  modal.close();

  if (!openDecorationModal(completedCookie, "next")) {
    focusAfterCompletion(completedCookie);
  }
}

function focusAfterCompletion(cookie) {
  const cookies = [...cookiesContainer.querySelectorAll(".cookie")];
  const currentIndex = cookies.indexOf(cookie);

  for (let offset = 1; offset < cookies.length; offset += 1) {
    const nextCookie = cookies[(currentIndex + offset) % cookies.length];

    if (!nextCookie.classList.contains("cookie--completed")) {
      nextCookie.focus();
      return;
    }
  }

  if (!calendarButton.hidden) {
    calendarButton.focus();
  }
}

// Restore cookie state
function restoreCookieState(cookie, cookieIndex) {
  const completedCookie = getActiveCompletions(completedCookies).find(
    (item) => item.cookieIndex === cookieIndex
  );

  if (completedCookie) {
    const decoration = decorations.find(
      (item) => item.id === completedCookie.decorationId
    );

    if (decoration) {
      applyDecoration(cookie, decoration, tasks[cookieIndex]);
      return;
    }
  }

  if (openedCookies.has(cookieIndex)) {
    markCookieOpened(cookie, tasks[cookieIndex]);
  }
}

// Celebrate
function celebrate() {
  if (
    isCelebrated ||
    getActiveCompletions(completedCookies).length !== tasks.length
  ) {
    return;
  }

  const isStarted = startCelebration({
    onCongratulationsClosed: markCongratulationsSeen,
  });

  if (!isStarted) {
    return;
  }

  startMusic();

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
    if (cookie.classList.contains("cookie--completed")) {
      openDecorationModal(cookie);
      return;
    }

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
  const returnCookie = taskModalReturnCookie;

  taskModalReturnCookie = null;
  selectedCookie = null;
  selectedTask = null;

  if (!returnCookie) {
    return;
  }

  window.setTimeout(() => {
    returnCookie.focus();
  }, 0);
});

calendarButton.addEventListener("click", celebrate);

decorationModalClose.addEventListener("click", () => {
  decorationModal.close();
});

decorationModalButton.addEventListener("click", () => {
  decorationModal.close();
});

decorationModalUndo.addEventListener("click", undoCompletion);

decorationModal.addEventListener("close", () => {
  const cookie = decorationModalCookie;
  const focusAfterClose = decorationModalFocusAfterClose;

  decorationModalCookie = null;
  decorationModalFocusAfterClose = "ornament";

  if (!cookie || focusAfterClose === "task") {
    return;
  }

  window.setTimeout(() => {
    if (focusAfterClose === "next") {
      focusAfterCompletion(cookie);
      return;
    }

    cookie.focus();
  }, 0);
});

function showUndoError() {
  decorationModalError.hidden = true;

  window.requestAnimationFrame(() => {
    decorationModalError.hidden = false;
  });
}

function undoCompletion() {
  if (isCelebrated) {
    return;
  }

  const cookie = decorationModalCookie;

  if (!cookie) {
    return;
  }

  const cookieIndex = Number(cookie.dataset.id) - 1;
  const record = getActiveCompletions(completedCookies).find(
    (item) => item.cookieIndex === cookieIndex
  );

  if (!record) {
    return;
  }

  const hadOpened = openedCookies.has(cookieIndex);

  record.undone = true;
  openedCookies.add(cookieIndex);

  if (!saveState()) {
    delete record.undone;

    if (!hadOpened) {
      openedCookies.delete(cookieIndex);
    }

    showUndoError();

    return;
  }

  restoreOpenedCookie(cookie, cookieIndex);
  updateProgress();
  decorationModalError.hidden = true;
  decorationModalFocusAfterClose = "task";
  taskModalReturnCookie = cookie;
  decorationModal.close();
  openCookieModal(cookie);
}

function openResetModal() {
  resetError.hidden = true;
  resetModal.showModal();
  resetCancel.focus();
}

function confirmReset() {
  if (!clearProgress()) {
    resetError.hidden = true;

    window.requestAnimationFrame(() => {
      resetError.hidden = false;
    });

    return;
  }

  stopMusic();
  window.location.reload();
}

bindMusicControl(musicButton);

restartButton.addEventListener("click", openResetModal);

resetModalClose.addEventListener("click", () => {
  resetModal.close();
});

resetCancel.addEventListener("click", () => {
  resetModal.close();
});

resetConfirm.addEventListener("click", confirmReset);

resetModal.addEventListener("close", () => {
  window.setTimeout(() => {
    restartButton.focus();
  }, 0);
});

// Initialize progress
updateProgress();

// Restore celebration
if (isCelebrated) {
  startCelebration({
    restore: true,
    showCongratulations: !hasSeenCongratulations,
    onCongratulationsClosed: markCongratulationsSeen,
  });
}