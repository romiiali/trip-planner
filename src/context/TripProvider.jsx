import { useEffect, useMemo, useReducer, useState } from 'react'
import { TripContext } from './tripContext'
import { saveTrip, loadTrip } from '../services/storage'
import { historyReducer, initialHistory } from './historyReducer'


export default function TripProvider ({children}) {
  const [history,dispatch]=useReducer(historyReducer,initialHistory)
  const[isLoaded,setIsLoaded]=useState(false)
  const state = history.present
  const canUndo= history.past.length > 0
  const canRedo = history.future.length > 0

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

  const value = useMemo(()=>({state,dispatch,isLoaded,history,canRedo,canUndo}),[state,isLoaded,canRedo,canUndo])
  return (
    <TripContext.Provider value={value}>
      {children}
    </TripContext.Provider>
  )
}
