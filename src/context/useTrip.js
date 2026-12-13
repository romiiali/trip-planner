import { useContext } from 'react'
import { TripContext } from './tripContext'

export const useTrip = () => useContext(TripContext)
