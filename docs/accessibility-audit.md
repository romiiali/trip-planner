# Accessibility audit (axe-core)

- **Tool:** axe-core 4.14.1, run in the browser against the production build (`npm run build` + `npm run preview`)
- **Rule sets:** `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `best-practice`
- **Date:** 2026-12-13

## Result: 0 critical, 0 serious, 0 moderate, 0 minor violations

| #   | App state audited                        | Violations | Needs review | Rules passed |
| --- | ---------------------------------------- | ---------- | ------------ | ------------ |
| 1   | Empty trip, light theme                  | 0          | 0            | 32           |
| 2   | Seeded with 1000 activities, light theme | 0          | 0            | 36           |
| 3   | Seeded with 1000 activities, dark theme  | 0          | 0            | 36           |
| 4   | Edit activity dialog open                | 0          | 0            | 37           |
| 5   | Confirm delete dialog open               | 0          | 0            | 37           |

The 1000-activity seed was used so that over-time warnings, virtualized lists and every card control were on the page during the audit.

## Focus trap check (same run)

- Opening the edit dialog moves focus to its first field: **pass**
- Focus stays inside the dialog: **pass**
- Escape closes the dialog and returns focus to the button that opened it: **pass**

## Issues found by the first run, and how they were fixed

| axe rule                      | Impact       | Problem                                                                                                              | Fix                                                                                                                    |
| ----------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `color-contrast`              | serious      | Blue-400/500 text on white or green-200 (2.2–4.3:1), gray-400/500 hints, and white text on red-400/red-500/green-500 | Darker shades of the same colors (blue-700/800, gray-600/700, red-700, green-700) so every pair is at least 4.5:1      |
| `nested-interactive`          | serious      | dnd-kit put `role="button"` on the whole card, which also holds buttons and a select                                 | Moved the drag listeners to a separate drag-handle button (`setActivatorNodeRef`). The card is a plain container again |
| `heading-order`               | moderate     | Day titles were `h1` followed by `h3`                                                                                | Page `h1` › day `h2` › card `h3`                                                                                       |
| `label-content-name-mismatch` | needs review | The drag handle's visible `⠿` text was not part of its "Drag …" label                                                | Replaced the text character with an `aria-hidden` SVG icon                                                             |

## How to reproduce

```powershell
npm run build
npm run preview
```

Open the app, then paste axe-core into the DevTools console (or use the axe DevTools extension) and run:

```js
await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })
```
