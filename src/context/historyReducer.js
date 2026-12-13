import { initialState, tripReducer } from "./tripReducer"

const non_recorded = new Set(['hydrate','UNDO','REDO'])

export function withHistory(reducer, limit=1000){
    return function historyReducer(historyState, action){

        if(action.type==='UNDO'){
            const{past,present,future}=historyState
            if(past.length===0)return historyState

            const previous = past[past.length -1]
            return{
                past:past.slice(0,-1),
                present:previous,
                future:[present,...future]
            }
        }
        if(action.type==='REDO'){
            const{past,present,future}=historyState
            if(future.length===0)return historyState

            const next=future[0]
            return{
                past:[...past,present],
                present:next,
                future:future.slice(1)
            }
        }
        const newPresent = reducer(historyState.present, action)
        //rollback fixes the present but keeps history, so undo can't bring the failed change back
        if(action.type==='rollback'){
            return {...historyState, present:newPresent}
        }
        if(non_recorded.has(action.type)){
            return {past:[],present:newPresent,future:[]}
        }
        if(newPresent===historyState.present){
            return historyState
        }
        const newPast=[...historyState.past , historyState.present]
        return{
            past: newPast.length > 1000 ? newPast.slice(newPast.length - 1000):newPast,
            present:newPresent,
            future:[]
        }
    }
}

export const historyReducer=withHistory(tripReducer)
export const initialHistory = {
    past:[],
    present: initialState,
    future:[]
}

