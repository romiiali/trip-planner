# Performance analysis (1000-activity dataset)

![React Profiler, editing one card with 1000 activities seeded](profiler.png)

> **Capture before submitting:** click **Seed 1000**, open React DevTools › Profiler, record while editing one card and while typing in the search box, then save the flamegraph screenshot here as `docs/profiler.png`.

## Analysis

With 1000 activities across five days, the first bottleneck was rendering itself. Every card is a sortable dnd-kit node with a select menu, so drawing all 1000 cards made the first paint and every scroll slow. Each day's list is now virtualized with custom windowing logic. Cards have a fixed height (150 px + 10 px gap), so the visible slice can be computed directly from `scrollTop`. Only about 35 cards are mounted at any time, out of 1000, and spacer divs keep the scrollbar the right size.

The second bottleneck was re-rendering. Any context change re-renders every consumer, so editing one card used to redraw every card in every column. `ActivityCard` is now wrapped in `React.memo` and gets everything as props, not from `useTrip()`. Its `mutate` callback is stable (`useCallback`), and the "move to" options only change when a day is added, renamed or archived (`useMemo`). `DayColumn` is memoized with a comparison that checks its cards one by one. The reducer keeps unchanged cards as the same objects, so after a single-card edit only that card's column re-renders. Sibling columns skip rendering entirely.

Finally, the edit, confirm and conflict dialogs are loaded with `React.lazy`. Their code downloads only the first time one opens (see `build-output.txt`). The main chunk is still large because MSW is bundled for the offline demo.
