import React from 'react'
import { useTrip } from '../context/useTrip'

export const ConflictDialouge = () => {
    const {conflict, resolveConflict} = useTrip()
    if(!conflict)return null

    const mine = conflict.mutation.action.changes ?? {}
    const server = conflict.server ?? {}
  return (
    <div>
        <div>
            <h2>Someone has changed this </h2>
            <div>
                <p>Yours : {mine.title} - {mine.cost}</p>
                <p>Server : {server.title} - {server.cost} </p>
            </div>
        </div>
        <div>
            <button onClick={()=>resolveConflict('mine')}>Keep Mine</button>
            <button onClick={()=>resolveConflict('server')}>Use Server</button>            
        </div>
    </div>
  )
}
