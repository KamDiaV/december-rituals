# December Rituals

An interactive December calendar featuring 25 fortune cookies, festive rituals, and a Christmas tree that gradually fills with decorations as tasks are completed.

**Live Demo:** _to be added_

## Overview

December Rituals is a small frontend project built as a self-contained web page. There is no account and no server-side progress.

- 25 December rituals, each with its own task and fortune.
- Interactive fortune cookies placed on the tree.
- A decoration that replaces each cookie once its ritual is completed.
- A festive evening celebration after all 25 rituals.
- Progress saved in the browser and restored on the next visit.

## Features

- Interactive fortune cookies.
- 25 unique rituals and fortune messages.
- Progressive Christmas tree decoration.
- A decoration distribution algorithm that avoids repeats within each round and minimizes the proximity of identical ornaments.
- Persistent progress using `localStorage`.
- Responsive layout.
- Native `<dialog>` elements for the cookie and celebration windows.
- Keyboard focus management when dialogs open and close.
- `prefers-reduced-motion` support.
- An evening celebration animated with CSS.
- Optimized WebP illustrations.
- Self-hosted fonts.
- No runtime dependencies.

Accessibility and cross-browser coverage are implemented and partly checked. They have not been fully verified with assistive technologies or in every browser.

## Tech Stack

- HTML5
- SCSS / Sass
- Vanilla JavaScript (ES modules)
- Vite
- BEM naming
- Web Storage API (`localStorage`)

Tooling dependencies are Vite and Sass. The built page does not ship a JavaScript framework or other runtime libraries.

## Project Structure

```text
december-rituals/
├── index.html
├── package.json
├── public/
│   └── favicon.ico
├── assets/
│   ├── fonts/                 # self-hosted WOFF2 files
│   └── images/
│       ├── illustrations/     # tree and cookies
│       └── decorations/       # ten tree ornaments
├── js/
│   ├── main.js
│   ├── tasks.js
│   ├── storage.js
│   ├── decorations.js
│   ├── decoration-utils.js
│   ├── cookie-positions.js
│   └── effects/
│       ├── celebration.js
│       ├── lights.js
│       └── snow.js
└── scss/
    ├── main.scss
    ├── abstracts/             # variables and mixins
    ├── base/                  # reset, fonts, global styles
    ├── layout/                # header, main, footer
    └── components/            # calendar, cookies, dialogs, progress
```

JavaScript responsibilities:

- `main.js` connects the page, cookie flow, progress, and celebration.
- `tasks.js` holds the 25 rituals, categories, and fortunes.
- `storage.js` saves and loads progress, and ignores invalid stored data.
- `decorations.js` defines the ten ornaments.
- `decoration-utils.js` chooses the next ornament.
- `cookie-positions.js` stores each cookie's place, rotation, and scale on the tree.
- `effects/celebration.js` runs and restores the evening sequence.
- `effects/lights.js` and `effects/snow.js` create the garland and snowfall.

SCSS is organized with BEM class names. `abstracts` holds shared tokens and mixins. `base` covers the reset, `@font-face` rules, and global styles. `layout` and `components` map to the regions of the page.

## Application Logic

Each cookie is in one of three states:

- **Closed.** The cookie can be opened.
- **Opened.** The cookie is broken. Its fortune and task stay visible, and the ritual is not completed yet.
- **Completed.** The cookie is replaced by an ornament and can no longer be opened.

Completing a ritual stores the cookie index together with the ornament id. The progress text and progress bar both follow that count. The "Decorate the tree" button appears only when all 25 rituals are complete and the celebration has not started.

Ornaments are handed out in rounds of ten, matching the number of decoration types. Within a round, each type is used once. A later round can repeat a type, but the algorithm prefers a placement that is not too close to the same ornament already on the tree.

Progress is stored only in this browser, under the key `december-rituals-v1`. There is no backend and no sync between devices or browsers. Clearing site data resets the calendar progress.

Two flags describe the finale:

- `isCelebrated` becomes true when the celebration starts, which is possible only after all 25 rituals. On the next visit the evening scene is restored immediately.
- `hasSeenCongratulations` becomes true when the congratulations dialog is closed. Until then, a reload opens that dialog again. After it has been closed, the evening scene returns without showing the dialog a second time.

## Performance

Illustrations were converted from large PNGs to WebP. The tree keeps its original pixel size. Cookies and ornaments were resized to the largest size they are actually displayed at, including high-density screens, without cropping their transparent margins. Two unused font files were removed. Motion uses opacity and transform in CSS. There is no Canvas layer and no runtime dependency.

The comparison below comes from Lighthouse against the local production build, before and after that optimization.

| | Before | After |
|---|---:|---:|
| Production build | 22.50 MB | 1.89 MB |
| Initial page transfer | 3.70 MB | 867 KB |
| Image assets | 21.47 MB | 1.14 MB |
| Desktop LCP | 2.7 s | 1.0 s |
| Mobile LCP | 16.1 s | 5.6 s |

These are laboratory results on a local preview, including simulated mobile throttling. They are not measurements of real visitors.

## Accessibility

The page uses semantic HTML, named controls, and a visible `:focus-visible` indicator. Opening a dialog moves focus to its title. After completing a ritual, focus moves to the next available cookie or the celebration button. Closing the congratulations dialog returns focus to the progress heading. The progress text is exposed with `aria-live`. Text colors were checked against their backgrounds for the day and evening themes. When reduced motion is requested, snowfall is omitted, the lights stay still, and the evening scene and congratulations appear without the timed animation.

This is not a claim of full WCAG conformance.

## Getting Started

```bash
npm install
npm run dev
```

`npm run dev` starts the Vite development server.

```bash
npm run build
npm run preview
```

`npm run build` writes the production assets to `dist/`. `npm run preview` serves that build locally.

## Known Limitations

- Progress is stored locally in the browser.
- There is no account and no cross-device synchronization.
- Cookie targets may overlap at extremely narrow effective viewport widths.
- Full cross-browser and assistive-technology testing has not been completed.

## Author

[KamDiaV](https://github.com/KamDiaV)
