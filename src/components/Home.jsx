import { Header } from './Header'
import { ToolBar } from './ToolBar'
import { ItineraryBoard } from './ItineraryBoard'
import TripProvider from '../context/TripProvider'
import { useUrlFilters } from '../context/urlFilters'
import { Toast } from './Toast'
import { ConflictDialouge } from './ConflictDialouge'

export const Home = () => {
  const [filters,setFilters]=useUrlFilters()
  return (
    <TripProvider>
      <div className='p-1 m-1 md:p-3 md:m-3 '>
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
