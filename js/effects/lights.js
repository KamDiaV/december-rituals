const lightPositions = [
  { x: 48, y: 18 },
  { x: 54, y: 23 },
  { x: 43, y: 27 },
  { x: 58, y: 31 },
  { x: 37, y: 34 },
  { x: 47, y: 37 },
  { x: 64, y: 40 },
  { x: 33, y: 43 },
  { x: 55, y: 45 },
  { x: 42, y: 49 },
  { x: 68, y: 51 },
  { x: 28, y: 53 },
  { x: 49, y: 56 },
  { x: 61, y: 59 },
  { x: 34, y: 62 },
  { x: 73, y: 64 },
  { x: 22, y: 67 },
  { x: 45, y: 69 },
  { x: 58, y: 72 },
  { x: 78, y: 74 },
  { x: 29, y: 76 },
  { x: 51, y: 79 },
  { x: 67, y: 81 },
  { x: 19, y: 83 },
  { x: 81, y: 85 },
  { x: 37, y: 87 },
  { x: 59, y: 89 },
];

export function startLights(container) {
  if (!container) {
    return;
  }

  const fragment = document.createDocumentFragment();

  lightPositions.forEach((position, index) => {
    const light = document.createElement("span");

    light.classList.add("calendar__light");
    if (index % 4 === 0) {
      light.classList.add("calendar__light--star");
    }

    light.style.setProperty("--x", `${position.x}%`);
    light.style.setProperty("--y", `${position.y}%`);

    light.style.setProperty(
      "--delay",
      `${index * 0.08}s`
    );

    light.style.setProperty(
      "--duration",
      `${2 + Math.random() * 2}s`
    );

    fragment.append(light);
  });

  container.replaceChildren(fragment);
  container.hidden = false;
}