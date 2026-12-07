import { cookiePositions } from "./cookie-positions.js";
import { decorations } from "./decorations.js";
import { tasks } from "./tasks.js";

const STORAGE_KEY = "december-rituals-v1";

const cookieCount = Math.min(cookiePositions.length, tasks.length);

const decorationIds = new Set(
  decorations.map((decoration) => decoration.id)
);

function createEmptyProgress() {
  return {
    openedCookies: new Set(),
    completedCookies: [],
    isCelebrated: false,
    hasSeenCongratulations: false,
  };
}

function isValidCookieIndex(value) {
  return Number.isInteger(value)
    && value >= 0
    && value < cookieCount;
}

export function isActiveCompletion(item) {
  return item.undone !== true;
}

export function getActiveCompletions(completedCookies) {
  return completedCookies.filter(isActiveCompletion);
}

function normalizeCompletedCookies(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const seenIndices = new Set();
  const completedCookies = [];

  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      continue;
    }

    const { cookieIndex, decorationId } = item;

    if (!isValidCookieIndex(cookieIndex) || !decorationIds.has(decorationId)) {
      continue;
    }

    if (seenIndices.has(cookieIndex)) {
      continue;
    }

    seenIndices.add(cookieIndex);

    const record = {
      cookieIndex,
      decorationId,
    };

    if (item.undone === true) {
      record.undone = true;
    }

    completedCookies.push(record);
  }

  return completedCookies;
}

function normalizeOpenedCookies(value, completedIndices) {
  if (!Array.isArray(value)) {
    return new Set();
  }

  const openedCookies = new Set();

  for (const cookieIndex of value) {
    if (!isValidCookieIndex(cookieIndex) || completedIndices.has(cookieIndex)) {
      continue;
    }

    openedCookies.add(cookieIndex);
  }

  return openedCookies;
}

export function saveProgress(
  openedCookies,
  completedCookies,
  isCelebrated = false,
  hasSeenCongratulations = false
) {
  const state = {
    openedCookies: [...openedCookies],
    completedCookies,
    isCelebrated,
    hasSeenCongratulations,
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

    return true;
  } catch (error) {
    console.warn("Unable to save progress:", error);

    return false;
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY);

    return localStorage.getItem(STORAGE_KEY) === null;
  } catch (error) {
    console.warn("Unable to clear progress:", error);

    return false;
  }
}

export function loadProgress() {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (!savedState) {
      return createEmptyProgress();
    }

    const state = JSON.parse(savedState);

    if (!state || typeof state !== "object" || Array.isArray(state)) {
      return createEmptyProgress();
    }

    const completedCookies = normalizeCompletedCookies(state.completedCookies);
    const completedIndices = new Set(
      getActiveCompletions(completedCookies).map((item) => item.cookieIndex)
    );
    const openedCookies = normalizeOpenedCookies(
      state.openedCookies,
      completedIndices
    );

    for (const item of completedCookies) {
      if (item.undone === true) {
        openedCookies.add(item.cookieIndex);
      }
    }

    const isCelebrated = state.isCelebrated === true
      && getActiveCompletions(completedCookies).length === tasks.length;

    return {
      openedCookies,
      completedCookies,
      isCelebrated,
      hasSeenCongratulations: isCelebrated
        && state.hasSeenCongratulations === true,
    };
  } catch (error) {
    console.warn("Unable to load progress:", error);

    return createEmptyProgress();
  }
}
