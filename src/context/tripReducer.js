// {
//   budget: 10000,

//   days: [{ id, title, cardIds: [], archived: false, version: 1, lastModifiedAt }],

//   cards: { [id]: { id, title, notes, duration, cost, tags: [], version: 1, lastModifiedAt } }

// }

export const newDay = (title)=>({
    id: crypto.randomUUID(),
    title,
    cardIds: [],
    archived: false,
    version:1,
    lastModifiedAt: Date.now()
})

export const newCard = (overrides = {}) => ({
  id: crypto.randomUUID(),
  title: 'Untitled',
  notes: '',
  duration: 0,
  cost: 0,
  tags: [],
  version: 1,
  lastModifiedAt: Date.now(),
  ...overrides,
})

export const initialState = {
    budget:1000,
    days: [newDay("Unscheduled Activities Card"),newDay("day1 : arrival")],
    cards:{}
}

// initialState and a switch: , , , , , , , UNDO, REDO, ROLLBACK, RESOLVE_CONFLICT

export function  tripReducer(state,action) {
    switch(action.type){
        case 'hydrate':
            return action.trip
        case 'add_day':
            return{...state, days:[...state.days, action.day]}
        case 'add_card':{
            const {dayId,card}=action
            return{
                ...state, 
                cards: {...state.cards, [card.id]:card},
                days: state.days.map((d)=>
                d.id === dayId?{...d, cardIds:[...d.cardIds, card.id], version:d.version+1 , lastModifiedAt:Date.now()}:d)
            }}
        case 'rename_day':
            return {...state, 
                days: state.days.map((d)=>
                d.id===action.dayId? {...d, title: action.title, version:d.version+1, lastModifiedAt: Date.now()}:d)
            }
        case 'archive_day':
            return {...state,
                days: state.days.map((d)=>
                d.id===action.dayId?{...d, archived:true,version:d.version+1, lastModifiedAt: Date.now() }:d)
            }
        case 'edit_card':{
            const {cardId,changes}=action
            const old=state.cards[cardId]
            if(!old)return state
            return {
                ...state,
                cards:{
                    ...state.cards,
                    [cardId]:{...old,...changes,version:old.version+1,lastModifiedAt:Date.now()}
                }
            }}
        case 'delete_card':{
            const {cardId}=action
            const {[cardId]:_removed,...restCards}=state.cards
            return{
                ...state,
                cards: restCards,
                days: state.days.map(d=>
                    d.cardIds.includes(cardId)?{...d, cardIds:d.cardIds.filter(id=>id !==cardId)}:d
                )
            }
        }  
        case 'delete_day':{
            const {dayId}=action
            const day= state.days.find(d=>d.id===dayId)
            if(!day)return state
            const cards={...state.cards}
            for(const id of day.cardIds)delete cards[id]
            return{
                ...state,
                days:state.days.filter(d=>d.id !== dayId),
                cards
            }
        }    
        case 'move_card':{
            const{cardId,fromDayId,toDayId}=action
            if(fromDayId===toDayId)return state
            if(!state.cards[cardId])return state
            return{
                ...state,
                days:state.days.map(d=>{
                    if(d.id===fromDayId)return{...d,cardIds:d.cardIds.filter(id=>id !== cardId), version: d.version+1, lastModifiedAt:Date.now()}
                    if(d.id===toDayId)return{...d, cardIds:[...d.cardIds , cardId],version:d.version+1, lastModifiedAt:Date.now()}
                    return d
                })
            }
        }
        case 'rollback':{
            const cards = {...state.cards}
            for(const [id,old] of Object.entries(action.snapshot.cards)){
                if(old)cards[id]=old
                else delete cards[id]
            }
            const snapDays=action.snapshot.days
            // drop days that didn't exist before (added), restore the old version of the rest
            const days = state.days
                .filter((d)=> !(d.id in snapDays) || snapDays[d.id])
                .map((d)=> snapDays[d.id] ?? d)
            return {...state, cards, days}
        }
        default:
            return state
    }
}