import { DayColumn } from './DayColumn'
import { useTrip } from '../context/useTrip'

import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { matchFilter } from '../utils/helpers'
import { newDay } from '../context/tripReducer'

export const ItineraryBoard = ({filters}) => {
  const {state,isLoaded,dispatch,mutate}=useTrip()
  const sensors = useSensors(
    useSensor(PointerSensor,{
      activationConstraint:{distance:5}
    })
  )
  if(!isLoaded)return<p>Loading....</p>

  const handleDragEnd = (event)=>{
    const{active,over}=event
    if(!over)return 
    const cardId=active.id
    const sourceDayId = active.data.current?.dayId
    const destDayId= over.data.current?.dayId || over.id

    if(sourceDayId === destDayId)return
    mutate({type:'move_card', cardId, fromDayId: sourceDayId, toDayId: destDayId})
  }

  return (
    <div>
      <button className='sub-info ' onClick={()=>mutate({type:'add_day', day:newDay('New Day')})}>+ add day </button>

      <DndContext onDragEnd={handleDragEnd} sensors={sensors} collisionDetection={closestCenter} >

        {/* small screens: one row that scrolls sideways, md+: wrap like before */}
        <div className='flex flex-row flex-nowrap overflow-x-auto snap-x snap-mandatory md:flex-wrap md:overflow-visible md:justify-center '>
          {state.days.filter((d)=> !d.archived).map((day)=>(
            <DayColumn key={day.id} day={day} cards={day.cardIds.map((id)=>state.cards[id]).filter(Boolean).filter((card)=>matchFilter({card,query:filters.q,tag:filters.tag}))}/>
          ))}
          
        </div>
      </DndContext>
    </div>
  )
}
