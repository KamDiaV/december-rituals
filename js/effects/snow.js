const SNOWFLAKE_COUNT = 30;

export function startSnow(container) {
  if (!container) {
    return;
  }

  const fragment = document.createDocumentFragment();

  for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
    const snowflake = document.createElement("span");

    snowflake.classList.add("winter-effects__snowflake");

    snowflake.style.setProperty(
      "--x",
      `${Math.random() * 100}%`
    );

    snowflake.style.setProperty(
      "--size",
      `${2 + Math.random() * 4}px`
    );

    snowflake.style.setProperty(
      "--duration",
      `${12 + Math.random() * 12}s`
    );

    snowflake.style.setProperty(
      "--delay",
      `${-Math.random() * 20}s`
    );

    snowflake.style.setProperty(
      "--drift",
      `${-40 + Math.random() * 80}px`
    );

    snowflake.style.setProperty(
      "--opacity",
      `${0.3 + Math.random() * 0.6}`
    );

    fragment.append(snowflake);
  }

  container.replaceChildren(fragment);
  container.hidden = false;
}