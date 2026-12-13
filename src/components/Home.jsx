import { lazy } from 'react'
import { Header } from './Header'
import { ToolBar } from './ToolBar'
import { ItineraryBoard } from './ItineraryBoard'
import TripProvider from '../context/TripProvider'
import { useUrlFilters } from '../context/urlFilters'
import { useTrip } from '../context/useTrip'
import { Toast } from './Toast'
import { Modal } from './Modal'

//lazy: the conflict dialog's code only downloads the first time a 409 happens
const ConflictDialouge = lazy(() =>
  import('./ConflictDialouge').then((m) => ({ default: m.ConflictDialouge })),
)

//needs to be inside TripProvider to read the conflict; Escape = keep my version (what's on screen)
const ConflictHost = () => {
  const { conflict, resolveConflict } = useTrip()
  if (!conflict) return null
  return (
    <Modal role="alertdialog" label="Edit conflict" onClose={() => resolveConflict('mine')}>
      <ConflictDialouge conflict={conflict} onResolve={resolveConflict} />
    </Modal>
  )
}

export const Home = () => {
  const [filters, setFilters] = useUrlFilters()
  return (
    <TripProvider>
      <main className="p-1 m-1 md:p-3 md:m-3 ">
        <div>
          <Header />
        </div>
        <div>
          <ToolBar filters={filters} onChange={setFilters} />
        </div>
        <div>
          <ItineraryBoard filters={filters} />
        </div>
      </main>
      <Toast />
      <ConflictHost />
    </TripProvider>
  )
}
