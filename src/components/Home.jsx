import { Header } from './Header'
import { ToolBar } from './ToolBar'
import { ItineraryBoard } from './ItineraryBoard'
import TripProvider from '../context/TripProvider'
import { useUrlFilters } from '../context/UrlFilters'
import { Toast } from './Toast'
import { ConflictDialouge } from './ConflictDialouge'

export const Home = () => {
  const [filters,setFilters]=useUrlFilters()
  return (
    <TripProvider>
      <div className='p-3 m-3 '>
          <div>
            <Header/>
          </div>
          <div>
            <ToolBar filters={filters} onChange={setFilters}/>
          </div>
          <div>
              <ItineraryBoard filters={filters} />
          </div>
      </div>
      <Toast/>
      <ConflictDialouge/>
      
    </TripProvider>

  )
}
