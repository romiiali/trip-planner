import React from 'react'
import { Header } from './Header'
import { ToolBar } from './ToolBar'
import { ItineraryBoard } from './ItineraryBoard'
import TripProvider from '../context/TripProvider'

export const Home = () => {
  return (
    <TripProvider>
      <div className='p-3 m-3 '>
          <div>
            <Header/>
          </div>
          <div>
            <ToolBar/>
          </div>
          <div>
              <ItineraryBoard/>
          </div>
      </div>
    </TripProvider>

  )
}
