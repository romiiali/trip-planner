import { useState } from 'react'
import { formatDuration } from '../utils/helpers'
import { useTrip } from '../context/useTrip'
import { ConfirmDialouge } from './ConfirmDialouge'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ActivityModalCard } from './ActivityModalCard'

export const ActivityCard = ({id,dayId, title,category,time,cost,notes,remTime}) => {
  const {state,dispatch,mutate}=useTrip()
  const[pending,setPending]=useState(null)
  const [showForm, setShowForm]=useState(null)

  const {attributes,listeners,setNodeRef,transform,transition,isDragging } = useSortable({id: id, data: {dayId}})
    const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1, 
  };

  const handleDeleteCard = ()=>{
        mutate({type:'delete_card',cardId:id})
        setPending(null)
    }
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className='activity-card'>

      <div className='flex flex-row justify-between'>
        <h2 className='subtext'>{title}</h2>

        <button className='text-gray-500 scale-85'
        onClick={()=>setPending(true)}>remove</button>

        <select aria-label={`Move ${title} to`} value={dayId}
          onChange={e => mutate({ type: 'move_card', cardId: id, fromDayId: dayId, toDayId: e.target.value })}>
          {state.days.filter(d => !d.archived).map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>

      </div>
        <p className='text-sm '>{notes}</p>

        {pending && <ConfirmDialouge msg={'Are you sure you want to delete (cannot archive) this activity card?'} onConfirm={handleDeleteCard} onCancel={()=>setPending(null)}/> }

        <div className='sub-info scale-100  '>
            <p>{category?.join(', ')}  {formatDuration(time)} | {cost}le </p>
        </div>
        <button className='text-gray-500 scale-85' onClick={()=>setShowForm(true)}>Edit Card</button>
        {showForm && <ActivityModalCard card={{id, title,notes,time,cost,tags: category,}} dayId={dayId} remTime={remTime} onClose={()=>setShowForm(false)}/>}
    </div>
  )
}
