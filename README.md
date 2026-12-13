# Smart Trip & Itinerary Planner

An offline-first trip planner built with React, Vite and Tailwind CSS. It has day columns, drag-and-drop activity cards, live time/budget rollups, URL-synced filters, undo/redo, and optimistic saves against a Mock Service Worker (MSW) API.

## Setup

```bash
npm install
npm run dev        # dev server at http://localhost:5173
npm run build      # production build (see docs/build-output.txt)
npm run preview    # serve the production build
npm run lint       # ESLint (react, jsx-a11y, hooks): 0 errors
npm run format     # Prettier
```

## Seeding 500+ activities

Click **Seed 1000** in the toolbar. It replaces the trip with 5 days × 200 realistic Cairo activities (1000 cards). The generator lives in `src/scripts/seedData.js`. Seeding is local only and is not sent to the server.

## Testing the mock server

MSW intercepts `POST /api/mutations` and adds 800 ms of latency. Switch its behaviour from the browser console:

```js
serverControl.mode = '500' // fails: the change is rolled back and a toast is shown
serverControl.mode = '409' // conflict: the ConflictModal opens
serverControl.mode = 'ok'
```

To test offline sync, set DevTools › Network to **Offline**, make changes, then go back online. Queued changes are sent straight away and also every 30 seconds.

**Keyboard:** Ctrl/Cmd+Z undo, Ctrl/Cmd+Y redo, Shift+N new day. On a card's drag handle, Space picks the card up, arrow keys move it, and Space drops it. The "Move to" select also moves cards between days.

## Architecture & engineering trade-offs

**Component hierarchy.** `App` › `Home` renders `TripProvider`, which wraps `Header` (spend vs budget, budget input, currency, theme), `ToolBar` (search, tag filters, undo/redo, seed, live activity count) and `ItineraryBoard`. The board owns the dnd-kit `DndContext` and renders one `DayColumn` per day, and each column renders `ActivityCard`s. Dialogs (edit form, confirm, conflict) go through one shared `Modal`. It portals them to `<body>`, wraps them in `Suspense`, traps focus, and closes on Escape.

**State.** All trip data (budget, days, cards) lives in one `useReducer`, wrapped by a `withHistory` reducer that keeps `past/present/future` for multi-level undo/redo. Every change goes through a reducer action. View settings (theme, display currency) are kept out of the reducer on purpose. They aren't trip data, so they must not be undoable or sent to the server. They live in `useState` and are saved to localStorage. The trip is saved to localStorage after every change and loaded back on startup, so the app works fully offline.

**URL sync.** `useUrlFilters` reads `?q=&tag=` on load, writes filter changes back with `history.replaceState`, and listens to `popstate`. Filters only change what is displayed. They never touch the stored trip.

**Optimistic UI and rollback.** `mutate(action)` first saves a _snapshot_: the old versions of only the cards and days the action touches (and the budget for `set_budget`). It then dispatches the action straight away, so the UI and the rollups update instantly, and sends it to MSW. A 500 dispatches `rollback`, which puts the snapshot back (re-adding deleted items and removing added ones) and shows a toast. `rollback` replaces the present state but leaves undo history alone, so Undo can't bring the failed change back. A 409 opens the ConflictModal, which highlights the fields that differ. "Keep My Version" resends with `force: true`. "Use Server Version" applies the server's fields. A network error queues the change in localStorage. The queue is flushed on the `online` event and every 30 seconds.

**Performance.** Cards have a fixed height, so each day list uses custom windowing and only mounts about 35 of 1000 cards. `ActivityCard` and `DayColumn` are wrapped in `React.memo`. Cards get stable props (`mutate`, memoized day options) instead of reading context, so editing one card re-renders only its own column. Dialogs are lazy-loaded chunks. See `docs/performance.md`.

**A debugging challenge.** Saves were "succeeding" with no mock latency and the console showed `TypeError: Failed to fetch` coming from `mockServiceWorker.js`. The worker was registered and the handler looked right. The cause was a one-letter mismatch: the client posted to `/api/mutation` but the handler listened on `/api/mutations`. With `onUnhandledRequest: 'bypass'`, MSW silently passed the request through to the real network, which then failed. Matching the paths fixed it. I learned that `bypass` hides typos, and that `onUnhandledRequest: 'warn'` is useful while developing.

**Trade-offs.** localStorage was chosen over IndexedDB because it's simpler and the data is small. Virtualization means you can only drop next to cards that are currently rendered (dropping on the column itself always works). ESLint 10 is newer than `eslint-plugin-react`/`jsx-a11y` support, so they're loaded through `@eslint/compat`.

## Docs

- `docs/accessibility-audit.md`: axe-core audit, 0 violations
- `docs/performance.md`: Profiler screenshot and analysis
- `docs/build-output.txt`: production build with code-split chunks
