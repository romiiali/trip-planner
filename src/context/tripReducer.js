// {
//   budget: 10000,

//   days: [{ id, title, cardIds: [], archived: false, version: 1, lastModifiedAt }],

//   cards: { [id]: { id, title, notes, duration, cost, tags: [], version: 1, lastModifiedAt } }

// }

export const newDay = (title) => ({
  id: crypto.randomUUID(),
  title,
  cardIds: [],
  archived: false,
  version: 1,
  lastModifiedAt: Date.now(),
})

export const newCard = (overrides = {}) => ({
  id: crypto.randomUUID(),
  title: 'Untitled',
  notes: '',
  duration: 0,
  cost: 0,
  tags: [],
  version: 1,
  lastModifiedAt: Date.now(),
  ...overrides,
})

export const initialState = {
  budget: 1000,
  days: [newDay('Unscheduled Activities Card'), newDay('day1 : arrival')],
  cards: {},
}

// initialState and a switch: , , , , , , , UNDO, REDO, ROLLBACK, RESOLVE_CONFLICT

export function tripReducer(state, action) {
  switch (action.type) {
    case 'hydrate':
      return action.trip
    case 'set_budget': {
      const budget = Number(action.budget)
      if (!Number.isFinite(budget) || budget < 0 || budget === state.budget) return state
      return { ...state, budget }
    }
    case 'add_day':
      return { ...state, days: [...state.days, action.day] }
    case 'add_card': {
      const { dayId, card } = action
      return {
        ...state,
        cards: { ...state.cards, [card.id]: card },
        days: state.days.map((d) =>
          d.id === dayId
            ? { ...d, cardIds: [...d.cardIds, card.id], version: d.version + 1, lastModifiedAt: Date.now() }
            : d,
        ),
      }
    }
    case 'rename_day':
      return {
        ...state,
        days: state.days.map((d) =>
          d.id === action.dayId
            ? { ...d, title: action.title, version: d.version + 1, lastModifiedAt: Date.now() }
            : d,
        ),
      }
    case 'archive_day':
      return {
        ...state,
        days: state.days.map((d) =>
          d.id === action.dayId
            ? { ...d, archived: true, version: d.version + 1, lastModifiedAt: Date.now() }
            : d,
        ),
      }
    case 'edit_card': {
      const { cardId, changes } = action
      const old = state.cards[cardId]
      if (!old) return state
      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: { ...old, ...changes, version: old.version + 1, lastModifiedAt: Date.now() },
        },
      }
    }
    case 'delete_card': {
      const { cardId } = action
      const { [cardId]: _removed, ...restCards } = state.cards
      return {
        ...state,
        cards: restCards,
        days: state.days.map((d) =>
          d.cardIds.includes(cardId) ? { ...d, cardIds: d.cardIds.filter((id) => id !== cardId) } : d,
        ),
      }
    }
    case 'delete_day': {
      const { dayId } = action
      const day = state.days.find((d) => d.id === dayId)
      if (!day) return state
      const cards = { ...state.cards }
      for (const id of day.cardIds) delete cards[id]
      return {
        ...state,
        days: state.days.filter((d) => d.id !== dayId),
        cards,
      }
    }
    case 'move_card': {
      //toIndex (optional): position in the target day, no toIndex = add to the end
      const { cardId, fromDayId, toDayId, toIndex } = action
      if (!state.cards[cardId]) return state
      const insert = (ids) => {
        const at = toIndex == null ? ids.length : Math.min(Math.max(toIndex, 0), ids.length)
        return [...ids.slice(0, at), cardId, ...ids.slice(at)]
      }
      const touch = (d, cardIds) => ({ ...d, cardIds, version: d.version + 1, lastModifiedAt: Date.now() })

      //same day: reorder (take it out, put it back at toIndex)
      if (fromDayId === toDayId) {
        const day = state.days.find((d) => d.id === fromDayId)
        if (!day || toIndex == null || day.cardIds.indexOf(cardId) === toIndex) return state
        const cardIds = insert(day.cardIds.filter((id) => id !== cardId))
        return { ...state, days: state.days.map((d) => (d.id === fromDayId ? touch(d, cardIds) : d)) }
      }
      return {
        ...state,
        days: state.days.map((d) => {
          if (d.id === fromDayId)
            return touch(
              d,
              d.cardIds.filter((id) => id !== cardId),
            )
          if (d.id === toDayId) return touch(d, insert(d.cardIds))
          return d
        }),
      }
    }
    case 'rollback': {
      const cards = { ...state.cards }
      for (const [id, old] of Object.entries(action.snapshot.cards)) {
        if (old) cards[id] = old
        else delete cards[id]
      }
      const snapDays = action.snapshot.days
      // drop days that didn't exist before (added), restore the old version of the rest
      const days = state.days
        .filter((d) => !(d.id in snapDays) || snapDays[d.id])
        .map((d) => snapDays[d.id] ?? d)
      //days that were deleted come back too
      for (const old of Object.values(snapDays)) {
        if (old && !days.some((d) => d.id === old.id)) days.push(old)
      }
      const budget = 'budget' in action.snapshot ? action.snapshot.budget : state.budget
      return { ...state, cards, days, budget }
    }
    default:
      return state
  }
}
