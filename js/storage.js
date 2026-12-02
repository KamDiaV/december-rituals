const STORAGE_KEY = "december-rituals-v1";

export function saveProgress(
  openedCookies,
  completedCookies,
  isCelebrated = false
) {
  const state = {
    openedCookies: [...openedCookies],
    completedCookies,
    isCelebrated,
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Unable to save progress:", error);
  }
}

export function loadProgress() {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (savedState) {
      const state = JSON.parse(savedState);

      if (
        Array.isArray(state.openedCookies) &&
        Array.isArray(state.completedCookies)
      ) {
        return {
          openedCookies: new Set(state.openedCookies),
          completedCookies: state.completedCookies,
          isCelebrated: state.isCelebrated === true,
        };
      }
    }
  } catch (error) {
    console.warn("Unable to load progress:", error);
  }

  return {
    openedCookies: new Set(),
    completedCookies: [],
    isCelebrated: false,
  };
}