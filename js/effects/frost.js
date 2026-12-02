export function startFrost(container) {
  if (!container) {
    return;
  }

  container.hidden = false;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      container.classList.add("winter-effects--active");
    });
  });
}