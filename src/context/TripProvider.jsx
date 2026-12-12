import React, { useEffect, useMemo, useReducer, useState } from 'react'
import { initialState, tripReducer } from './tripReducer'
import { TripContext } from './tripContext'
import { saveTrip, loadTrip } from '../services/storage'


export default function TripProvider ({children}) {
  const [state,dispatch]=useReducer(tripReducer,initialState)
  const[isLoaded,setIsLoaded]=useState(false)

  useEffect(()=>{
    try{
      const saved=loadTrip()
      if(saved)dispatch({type:'hydrate',trip:saved})
    }catch(e){
      console.error('loadtrip failed',e)
    }finally{
      setIsLoaded(true)
    }
  },[])

  useEffect(()=>{
    if(!isLoaded)return
    saveTrip(state)   
  },[state,isLoaded])

  const value = useMemo(()=>({state,dispatch,isLoaded}),[state,isLoaded])
  return (
    <TripContext.Provider value={value}>
      {children}
    </TripContext.Provider>
  )
}
