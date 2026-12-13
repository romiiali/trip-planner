//format duration to get from minutes to hours / minutes
export function formatDuration(time) {
  const total = Math.max(0, Math.round(time))
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (hours && minutes) return `${hours}h ${minutes}min`
  if (hours) return `${hours}h `
  return `${minutes}min `
}

//daytotals function that returns total of duration and total of cost form all cards using redce

export function dayTotals(cards = []) {
  return cards.reduce(
    (totals, card) => ({
      duration: totals.duration + (card.duration ?? 0),
      cost: totals.cost + (card.cost ?? 0),
    }),
    { duration: 0, cost: 0 },
  )
}

const rates = {
  usd: { rate: 55.5, symbol: '$' },
  eur: { rate: 58.48, symbol: '€' },
  le: { rate: 1, symbol: '£' },
}
//costs are stored in L.E, rate = how many L.E one unit of the currency is worth
export function formatMoney(amount, currency) {
  //usd , le , eur
  const curr = String(currency).toLowerCase()
  const entry = rates[curr]
  if (!entry) return `unknown currency`
  const n = Number(amount)
  if (n <= 0) return `${entry.symbol} 0`
  const value = Math.round((n / entry.rate) * 100) / 100
  return `${entry.symbol} ${value}`
}
export function createCard(cardInfo) {
  return {
    id: crypto.randomUUID(),
    title: cardInfo.title.trim(),
    notes: cardInfo.notes,
    duration: Number(cardInfo.duration) || 0,
    cost: Number(cardInfo.cost) || 0,
    tags: cardInfo.tags,
    version: 1,
    lastModifiedAt: Date.now(),
  }
}

export const activityCategories = ['Transit', 'Food', 'Sightseeing', 'Hotel']

export function errorMsg(msg) {
  return ` ${msg} `
}

//we need a filter that sees is a card has the inputed tags or search text input

export function matchFilter({ card, query, tag }) {
  const text = query.trim().toLowerCase()
  const textOk = !text || card.title.toLowerCase().includes(text) || card.notes.toLowerCase().includes(text)
  const tagOk = !tag || card.tags.includes(tag)
  return textOk && tagOk
}

export function takeSnapshot(state, action) {
  const cardId = action.cardId ?? action.card?.id
  //the day holding the card too, so a failed delete_card can put the card back in its day
  const holderId = cardId ? state.days.find((d) => d.cardIds.includes(cardId))?.id : undefined
  const dayIds = [action.dayId, action.fromDayId, action.toDayId, action.day?.id, holderId].filter(Boolean)
  //delete_day removes the day's cards as well, so save all of them
  const cardIds =
    action.type === 'delete_day'
      ? (state.days.find((d) => d.id === action.dayId)?.cardIds ?? [])
      : cardId
        ? [cardId]
        : []
  const snap = {
    cards: Object.fromEntries(cardIds.map((id) => [id, state.cards[id]])),
    days: Object.fromEntries(dayIds.map((id) => [id, state.days.find((d) => d.id === id)])),
  }
  if (action.type === 'set_budget') snap.budget = state.budget
  return snap
}
