import { lazy, memo, useState } from 'react'
import { ActivityCard, CARD_HEIGHT } from './ActivityCard'
import { dayTotals, formatDuration, formatMoney } from '../utils/helpers'
import { verticalListSortingStrategy } from '@dnd-kit/sortable'
import { errorMsg } from '../utils/helpers'
import { InlineEditor } from './InlineEditor'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext } from '@dnd-kit/sortable'
import { Modal } from './Modal'

const ActivityModalCard = lazy(() =>
  import('./ActivityModalCard').then((m) => ({ default: m.ActivityModalCard })),
)
const ConfirmDialouge = lazy(() => import('./ConfirmDialouge').then((m) => ({ default: m.ConfirmDialouge })))

//virtualization: every row is the same height, so from scrollTop we can work out which cards are visible
const ROW = CARD_HEIGHT + 10 // card + gap
const LIST_HEIGHT = 600 // max height of a day's card list before it scrolls
const OVERSCAN = 3 // extra cards rendered above/below so fast scrolling doesn't flash empty

const DayColumnInner = ({ day, cards, budget, dayOptions, mutate, currency }) => {
  const { duration: totalTime, cost: totalCost } = dayTotals(cards)
  const [showForm, setShowForm] = useState(false)
  const [pending, setPending] = useState(null)
  const [scrollTop, setScrollTop] = useState(0)

  //check if totaltime is more than 720 minutes display a overpacked day warning
  const overpacked = totalTime > 720
  const overBudget = totalCost > budget

  const handleDeleteDay = () => {
    mutate({ type: 'delete_day', dayId: day.id })
    setPending(null)
  }
  const handleArchiveDay = () => {
    mutate({ type: 'archive_day', dayId: day.id })
    setPending(null)
  }
  const renameDay = (title) => {
    mutate({ type: 'rename_day', dayId: day.id, title })
  }
  const { setNodeRef } = useDroppable({ id: day.id, data: { dayId: day.id } })

  //only the cards in view (+overscan) are rendered, spacers keep the scrollbar the right size
  const viewHeight = Math.min(cards.length * ROW, LIST_HEIGHT)
  const start = Math.max(0, Math.floor(scrollTop / ROW) - OVERSCAN)
  const end = Math.min(cards.length, Math.ceil((scrollTop + LIST_HEIGHT) / ROW) + OVERSCAN)
  const visible = cards.slice(start, end)

  return (
    <>
      <div className="accent-border m-2 md:m-4 p-3 shrink-0 w-[85vw] snap-center md:w-80 md:shrink">
        <div className="flex flex-row justify-between">
          <h2 className=" subtext text-2xl ">
            {' '}
            <InlineEditor label="day title" value={day.title} onSave={renameDay} />{' '}
          </h2>
          <button className="text-gray-700 dark:text-gray-300 scale-85" onClick={() => setPending(true)}>
            Remove day
          </button>
        </div>
        {pending && (
          <Modal role="alertdialog" label="Delete or archive day" onClose={() => setPending(null)}>
            <ConfirmDialouge
              msg={'Are you sure you want to delete/archive this day?'}
              onConfirm={handleDeleteDay}
              onArchive={handleArchiveDay}
              onCancel={() => setPending(null)}
            />
          </Modal>
        )}
        <div className="mt-2 sub-info justify-items-center">
          <h3>
            total time : {formatDuration(totalTime)} | total cost : {formatMoney(totalCost, currency)}{' '}
          </h3>
          {overpacked && (
            <p role="alert" className="error-msg">
              {errorMsg('You are over 12hr Time limit ')}
            </p>
          )}
          {overBudget && (
            <p role="alert" className="error-msg">
              {errorMsg('You are over budget')}
            </p>
          )}
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-400">{cards.length} activities</p>
        <div
          ref={setNodeRef}
          className="overflow-y-auto min-h-16"
          style={{ height: viewHeight || undefined }}
          onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        >
          <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
            <div style={{ height: start * ROW }} />
            {visible.map((card) => (
              <div key={card.id} style={{ height: ROW }}>
                <ActivityCard
                  remTime={720 - totalTime}
                  id={card.id}
                  title={card.title}
                  dayId={day.id}
                  category={card.tags}
                  time={card.duration}
                  cost={card.cost}
                  notes={card.notes}
                  dayOptions={dayOptions}
                  mutate={mutate}
                  currency={currency}
                />
              </div>
            ))}
            <div style={{ height: (cards.length - end) * ROW }} />
          </SortableContext>
        </div>
        <div>
          <button className="text-gray-700 dark:text-gray-300 scale-85" onClick={() => setShowForm(true)}>
            + Add Activity
          </button>
        </div>
        {showForm && (
          <Modal label="Add activity" onClose={() => setShowForm(false)}>
            <ActivityModalCard dayId={day.id} remTime={720 - totalTime} onClose={() => setShowForm(false)} />
          </Modal>
        )}
      </div>
    </>
  )
}

//memo: the board rebuilds the cards array every render, so compare it card by card
//(the reducer keeps unchanged cards as the same object), the rest by reference
const sameProps = (a, b) =>
  a.day === b.day &&
  a.budget === b.budget &&
  a.dayOptions === b.dayOptions &&
  a.mutate === b.mutate &&
  a.currency === b.currency &&
  a.cards.length === b.cards.length &&
  a.cards.every((c, i) => c === b.cards[i])

export const DayColumn = memo(DayColumnInner, sameProps)
