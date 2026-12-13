import { useEffect } from 'react'
import { useTrip } from '../context/useTrip'

export const Toast = () => {
  const { toast, setToast } = useTrip()
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast, setToast])
  if (!toast) return null

  return (
    <div role="status" className="fixed bottom-4 right-4 bg-red-700 text-white p-3 rounded-xl shadow-lg">
      {toast}
      <button className="ml-3 font-bold" onClick={() => setToast(null)} aria-label="Dismiss">
        x
      </button>
    </div>
  )
}
