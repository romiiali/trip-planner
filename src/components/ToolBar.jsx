import { activityCategories, matchFilter } from '../utils/helpers'
import { useTrip } from '../context/useTrip'
import { useEffect } from 'react'
import { newDay } from '../context/tripReducer'
import { makeSeedTrip } from '../scripts/seedData'

export const ToolBar = ({ filters, onChange }) => {
  const { state, dispatch, mutate, canRedo, canUndo } = useTrip()

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return
      const mod = e.ctrlKey || e.metaKey
      const key = e.key.toLowerCase()
      if (mod && key === 'z' && !e.shiftKey) {
        e.preventDefault()
        dispatch({ type: 'UNDO' })
      } else if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) {
        e.preventDefault()
        dispatch({ type: 'REDO' })
      } else if (e.shiftKey && key === 'n') {
        e.preventDefault()
        mutate({ type: 'add_day', day: newDay('New Day') })
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch, mutate])

  //count the cards the board is showing: cards in non-archived days that match the search/tag filters
  const numOfActivities = state.days
    .filter((d) => !d.archived)
    .flatMap((d) => d.cardIds)
    .map((id) => state.cards[id])
    .filter((card) => card && matchFilter({ card, query: filters.q, tag: filters.tag })).length

  //replaces the trip locally (hydrate, not mutate: test data shouldn't be sent to the server)
  const seed = () => {
    if (!window.confirm('Replace your trip with 1000 test activities?')) return
    dispatch({ type: 'hydrate', trip: makeSeedTrip() })
  }

  return (
    <div className="flex flex-col md:flex-row md:flex-wrap md:items-start justify-between gap-2 mt-3.5">
      <form className="">
        <label htmlFor="search-activities" className="subtext p-2 ">
          Search Activities
        </label>
        <input
          placeholder="search..."
          className=" border-2 border-gray-500 rounded dark:bg-gray-800"
          type="search"
          name="search-activities"
          id="search-activities"
          value={filters.q}
          onChange={(e) => onChange({ ...filters, q: e.target.value })}
        />
      </form>
      <div className="flex flex-row flex-wrap gap-2 ">
        {activityCategories.map((cat) => (
          <button
            type="button"
            onClick={() => onChange({ ...filters, tag: filters.tag === cat ? '' : cat })}
            aria-pressed={filters.tag === cat}
            key={cat}
            className="highlight-filter"
          >
            {cat}
          </button>
        ))}
        <button onClick={() => onChange({ ...filters, tag: '' })} type="button" className="highlight-filter">
          Clear tags
        </button>
      </div>
      <div>
        <button type="button" className="toggle-btn rounded-xl scale-90" onClick={seed}>
          Seed 1000
        </button>
        <button
          type="button"
          className="toggle-btn rounded-xl scale-90"
          onClick={() => dispatch({ type: 'REDO' })}
          disabled={!canRedo}
        >
          REDO
        </button>
        <button
          className="toggle-btn rounded-xl scale-90"
          type="button"
          onClick={() => dispatch({ type: 'UNDO' })}
          disabled={!canUndo}
        >
          UNDO
        </button>
        <p className="text-gray-600 dark:text-gray-400 scale-70 ">
          shift+n for a new day || ctrl+z for undo || ctrl/shift + y for redo
        </p>
      </div>
      <p className=" subtext " aria-live="polite">
        {numOfActivities} activities
      </p>
    </div>
  )
}
