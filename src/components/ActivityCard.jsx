import { lazy, memo, useState } from 'react'
import { formatDuration } from '../utils/helpers'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Modal } from './Modal'

//lazy: the form + confirm code only downloads the first time one is opened
const ActivityModalCard = lazy(()=>import('./ActivityModalCard').then(m=>({default:m.ActivityModalCard})))
const ConfirmDialouge = lazy(()=>import('./ConfirmDialouge').then(m=>({default:m.ConfirmDialouge})))

//every card is the same height so the day list can be virtualized (see DayColumn)
export const CARD_HEIGHT = 150

//memo: gets everything as props (no useTrip), so a card only re-renders when its own data changes
export const ActivityCard = memo(function ActivityCard({id,dayId, title,category,time,cost,notes,remTime,dayOptions,mutate}) {
  const[pending,setPending]=useState(null)
  const [showForm, setShowForm]=useState(null)

  const {attributes,listeners,setNodeRef,transform,transition,isDragging } = useSortable({id: id, data: {dayId}})
    const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    height: CARD_HEIGHT,
  };

  const handleDeleteCard = ()=>{
        mutate({type:'delete_card',cardId:id})
        setPending(null)
    }
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className='activity-card overflow-hidden mt-0 flex-nowrap'>

      <div className='flex flex-row justify-between gap-1'>
        <h2 className='subtext truncate'>{title}</h2>

        <button className='text-gray-500 scale-85'
        onClick={()=>setPending(true)}>remove</button>

        <select aria-label={`Move ${title} to`} value={dayId} className='max-w-28 dark:bg-gray-800'
          onChange={e => mutate({ type: 'move_card', cardId: id, fromDayId: dayId, toDayId: e.target.value })}>
          {dayOptions.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>

      </div>
        <p className='text-sm truncate'>{notes}</p>

        <div className='sub-info scale-100 py-1'>
            <p>{category?.join(', ')}  {formatDuration(time)} | {cost}le </p>
        </div>
        <button className='text-gray-500 scale-85' onClick={()=>setShowForm(true)}>Edit Card</button>

        {pending && <Modal onClose={()=>setPending(null)}>
          <ConfirmDialouge msg={'Are you sure you want to delete (cannot archive) this activity card?'} onConfirm={handleDeleteCard} onCancel={()=>setPending(null)}/>
        </Modal>}
        {showForm && <Modal onClose={()=>setShowForm(false)}>
          <ActivityModalCard card={{id, title,notes,duration:time,cost,tags: category,}} dayId={dayId} remTime={remTime} onClose={()=>setShowForm(false)}/>
        </Modal>}
    </div>
  )
})
