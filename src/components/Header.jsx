import { useEffect, useMemo, useState } from 'react'
import { useTrip } from '../context/useTrip'
import { formatMoney } from '../utils/helpers'

export const Header = () => {
  const { state, mutate, currency, setCurrency } = useTrip()
  const spent = useMemo(() => Object.values(state.cards).reduce((s, c) => s + c.cost, 0), [state.cards])
  const overBudget = spent > state.budget
  //remember the choice in localstorage, put the .dark class on <html> so all dark: classes switch
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])
  return (
    <div className=" flex flex-row flex-wrap items-center justify-between gap-2 bg-green-200 dark:bg-green-900 rounded p-2 ">
      <h1 className="text-2xl font-bold text-blue-700 dark:text-blue-300 shadow-green-900 shadow-2xl rounded ">
        My cairo trip
      </h1>
      <div className="flex flex-row flex-wrap items-center gap-2">
        {/* aria-live: screen readers hear the new total when spending or the budget changes */}
        <h2 aria-live="polite">
          Spent {formatMoney(spent, currency)}/{formatMoney(state.budget, currency)}{' '}
        </h2>
        {overBudget && (
          <p role="alert" className="error-msg">
            Trip is over budget
          </p>
        )}
        <BudgetInput budget={state.budget} onSave={(budget) => mutate({ type: 'set_budget', budget })} />
      </div>
      <select
        aria-label="Currency"
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="border-2 border-gray-400 rounded dark:bg-gray-800"
      >
        <option value="usd" className="option">
          USD $
        </option>
        <option value="le" className="option">
          L.E{' '}
        </option>
        <option value="eur" className="option">
          EUR €
        </option>
      </select>
      <button
        type="button"
        className="toggle-btn rounded-2xl"
        aria-pressed={dark}
        onClick={() => setDark((d) => !d)}
      >
        {dark ? 'Light mode' : 'Dark mode'}
      </button>
    </div>
  )
}

//budget is entered in L.E like costs; saved on Enter or when the input loses focus
const BudgetInput = ({ budget, onSave }) => {
  const [draft, setDraft] = useState(String(budget))
  const [prevBudget, setPrevBudget] = useState(budget)
  //budget changed from outside (undo, rollback, seed): show the new value
  if (budget !== prevBudget) {
    setPrevBudget(budget)
    setDraft(String(budget))
  }

  const save = () => {
    const n = Number(draft)
    if (draft.trim() === '' || !Number.isFinite(n) || n < 0) {
      setDraft(String(budget))
      return
    }
    if (n !== budget) onSave(n)
  }
  return (
    <label className="text-sm flex items-center gap-1">
      Budget (L.E)
      <input
        type="number"
        min="0"
        className="input-box mb-0 w-28"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === 'Enter') save()
        }}
      />
    </label>
  )
}
