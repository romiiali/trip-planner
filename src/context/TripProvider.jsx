import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { TripContext } from './tripContext'
import { saveTrip, loadTrip, loadQueue, saveQueue } from '../services/storage'
import { historyReducer, initialHistory } from './historyReducer'
import { sendMutation } from '../services/api'
import { takeSnapshot } from '../utils/helpers'

export default function TripProvider({ children }) {
  const [history, dispatch] = useReducer(historyReducer, initialHistory)
  const state = history.present
  const [isLoaded, setIsLoaded] = useState(false)
  const stateRef = useRef(state)
  const queueRef = useRef(loadQueue())
  const [toast, setToast] = useState(null)
  const [conflict, setConflict] = useState(null)
  const [announcement, setAnnouncement] = useState('')
  const canUndo = history.past.length > 0
  const canRedo = history.future.length > 0

  useEffect(() => {
    try {
      const saved = loadTrip()
      if (saved) dispatch({ type: 'hydrate', trip: saved })
    } catch (e) {
      console.error('loadtrip failed', e)
    } finally {
      setIsLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (!isLoaded) return
    saveTrip(state)
  }, [state, isLoaded])

  useEffect(() => {
    stateRef.current = state
  }, [state])

  const enqueue = (m) => {
    queueRef.current = [...queueRef.current, m]
    saveQueue(queueRef.current)
  }
  const dequeue = (id) => {
    queueRef.current = queueRef.current.filter((m) => m.id !== id)
    saveQueue(queueRef.current)
  }

  const mutate = useCallback(async (action) => {
    const mutation = {
      id: crypto.randomUUID(),
      action,
      snapshot: takeSnapshot(stateRef.current, action),
    }
    //screen-reader message for moves (drags have their own from dnd-kit, this covers the keyboard select)
    if (action.type === 'move_card' && action.fromDayId !== action.toDayId) {
      const s = stateRef.current
      setAnnouncement(
        `Moved ${s.cards[action.cardId]?.title ?? 'activity'} to ${s.days.find((d) => d.id === action.toDayId)?.title ?? 'another day'}`,
      )
    }
    dispatch(action)
    if (!navigator.onLine) {
      enqueue(mutation)
      return
    }
    try {
      await sendMutation(mutation)
    } catch (err) {
      if (err.status === 500) {
        dispatch({ type: 'rollback', snapshot: mutation.snapshot })
        setToast('Couldnt save, your change was reverted')
      } else if (err.status === 409) {
        setConflict({ mutation, server: err.serverVersion })
      } else {
        enqueue(mutation)
      }
    }
  }, [])

  const flush = useCallback(async () => {
    if (!navigator.onLine) return
    for (const m of [...queueRef.current]) {
      try {
        await sendMutation(m)
        dequeue(m.id)
      } catch (err) {
        if (err.status === 500) {
          dispatch({ type: 'rollback', snapshot: m.snapshot })
          dequeue(m.id)
          setToast('A queue change failed and was reverted')
        } else if (err.status === 409) {
          setConflict({ mutation: m, server: err.serverVersion })
          return
        } else {
          return
        }
      }
    }
  }, [])

  useEffect(() => {
    const onOnline = () => flush()
    const first = setTimeout(flush, 0) // send anything left in the queue from last session
    window.addEventListener('online', onOnline)
    const timer = setInterval(flush, 30000)
    return () => {
      window.removeEventListener('online', onOnline)
      clearInterval(timer)
      clearTimeout(first)
    }
  }, [flush])
  const resolveConflict = useCallback(
    async (choice) => {
      if (!conflict) return
      const { mutation, server } = conflict
      setConflict(null)
      dequeue(mutation.id)

      if (choice === 'server') {
        dispatch({ type: 'edit_card', cardId: mutation.action.cardId, changes: server })
        return
      }

      try {
        await sendMutation({ ...mutation, force: true })
      } catch {
        dispatch({ type: 'rollback', snapshot: mutation.snapshot })
        setToast('Couldnt save, your change was reverted')
      }
    },
    [conflict],
  )

  //display currency: a view setting, not trip data, so it's kept out of the reducer/undo history/server
  const [currency, setCurrencyState] = useState(() => localStorage.getItem('trip-currency') ?? 'le')
  const setCurrency = useCallback((c) => {
    setCurrencyState(c)
    localStorage.setItem('trip-currency', c)
  }, [])

  const value = useMemo(
    () => ({
      state,
      dispatch,
      mutate,
      isLoaded,
      history,
      canRedo,
      canUndo,
      toast,
      setToast,
      conflict,
      resolveConflict,
      currency,
      setCurrency,
    }),
    [
      state,
      mutate,
      isLoaded,
      history,
      canRedo,
      canUndo,
      toast,
      conflict,
      resolveConflict,
      currency,
      setCurrency,
    ],
  )
  return (
    <TripContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </TripContext.Provider>
  )
}
