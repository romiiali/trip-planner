import { lazy, memo, useState } from 'react'
import { formatDuration, formatMoney } from '../utils/helpers'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Modal } from './Modal'

//lazy: the form + confirm code only downloads the first time one is opened
const ActivityModalCard = lazy(() =>
  import('./ActivityModalCard').then((m) => ({ default: m.ActivityModalCard })),
)
const ConfirmDialouge = lazy(() => import('./ConfirmDialouge').then((m) => ({ default: m.ConfirmDialouge })))

//every card is the same height so the day list can be virtualized (see DayColumn)
export const CARD_HEIGHT = 150

//memo: gets everything as props (no useTrip), so a card only re-renders when its own data changes
export const ActivityCard = memo(function ActivityCard({
  id,
  dayId,
  title,
  category,
  time,
  cost,
  notes,
  remTime,
  dayOptions,
  mutate,
  currency,
}) {
  const [pending, setPending] = useState(null)
  const [showForm, setShowForm] = useState(null)

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: id, data: { dayId } })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    height: CARD_HEIGHT,
  }

  const handleDeleteCard = () => {
    mutate({ type: 'delete_card', cardId: id })
    setPending(null)
  }
  return (
    <div ref={setNodeRef} style={style} className="activity-card overflow-hidden mt-0 flex-nowrap">
      {/* the card itself isn't a button (it has buttons inside), dragging starts from the handle;
          the handle also works from the keyboard: Space to pick up, arrows to move, Space to drop */}

      <div className="flex flex-row justify-between gap-1">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Drag ${title}`}
          className="cursor-grab text-gray-700 dark:text-gray-300 px-1"
        >
          <svg
            aria-hidden="true"
            focusable="false"
            width="12"
            height="18"
            viewBox="0 0 12 18"
            fill="currentColor"
          >
            <circle cx="3" cy="3" r="1.6" />
            <circle cx="9" cy="3" r="1.6" />
            <circle cx="3" cy="9" r="1.6" />
            <circle cx="9" cy="9" r="1.6" />
            <circle cx="3" cy="15" r="1.6" />
            <circle cx="9" cy="15" r="1.6" />
          </svg>
        </button>
        <h3 className="subtext truncate grow">{title}</h3>

        <button className="text-gray-700 dark:text-gray-300 scale-85" onClick={() => setPending(true)}>
          remove
        </button>

        <select
          aria-label={`Move ${title} to`}
          value={dayId}
          className="max-w-28 dark:bg-gray-800"
          onChange={(e) =>
            mutate({ type: 'move_card', cardId: id, fromDayId: dayId, toDayId: e.target.value })
          }
        >
          {dayOptions.map((d) => (
            <option key={d.id} value={d.id}>
              {d.title}
            </option>
          ))}
        </select>
      </div>
      <p className="text-sm truncate">{notes}</p>

      <div className="sub-info scale-100 py-1">
        <p>
          {category?.join(', ')} {formatDuration(time)} | {formatMoney(cost, currency)}{' '}
        </p>
      </div>
      <button className="text-gray-700 dark:text-gray-300 scale-85" onClick={() => setShowForm(true)}>
        Edit Card
      </button>

      {pending && (
        <Modal role="alertdialog" label="Confirm delete" onClose={() => setPending(null)}>
          <ConfirmDialouge
            msg={'Are you sure you want to delete (cannot archive) this activity card?'}
            onConfirm={handleDeleteCard}
            onCancel={() => setPending(null)}
          />
        </Modal>
      )}
      {showForm && (
        <Modal label="Edit activity" onClose={() => setShowForm(false)}>
          <ActivityModalCard
            card={{ id, title, notes, duration: time, cost, tags: category }}
            dayId={dayId}
            remTime={remTime}
            onClose={() => setShowForm(false)}
          />
        </Modal>
      )}
    </div>
  )
})
