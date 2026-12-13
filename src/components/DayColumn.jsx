import { useState } from 'react'
import { ActivityCard } from './ActivityCard'
import { dayTotals, formatDuration, formatMoney } from '../utils/helpers'
import { verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useTrip } from '../context/useTrip'
import { ActivityModalCard } from './ActivityModalCard'
import { errorMsg } from '../utils/helpers'
import { ConfirmDialouge } from './ConfirmDialouge'
import { InlineEditor } from './InlineEditor'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext } from '@dnd-kit/sortable'

// we need to add later a prop that passes the state for each day to map over an display it and pass the info of each activty in each day we wil do this using the globalcontext i think
export const DayColumn = ({day, cards}) => {
    const{state,dispatch,mutate}=useTrip()
    const {duration:totalTime, cost: totalCost}=dayTotals(cards)
    const [showForm,setShowForm]=useState(false)
    const[pending,setPending]=useState(null)

    //check if totaltime is more than 720 minutes display a overpacked day warning 
    const overpacked = totalTime>720
    const overBudget = totalCost > state.budget
    
    const handleDeleteDay = ()=>{
        mutate({type:'delete_day', dayId: day.id})
        setPending(null)
    }
    const handleArchiveDay = ()=>{
        mutate({type:'archive_day', dayId: day.id})
        setPending(null)
    }
    const renameDay = (title)=>{
        mutate({type:'rename_day', dayId: day.id, title})
    }
    const {setNodeRef} = useDroppable({id: day.id, data:{dayId:day.id}
    })
    return (
        <>
            <div className='accent-border m-2 md:m-4 p-3 shrink-0 w-[85vw] snap-center md:w-auto md:shrink'>
                <div className='flex flex-row justify-between'>
                    
                    <h1 className=' subtext text-2xl '> <InlineEditor label="day title" value={day.title} onSave={renameDay}/> </h1>
                    <button className='text-gray-500 scale-85' 
                    onClick={()=>setPending(true)}>Remove day</button>
                </div>
                {pending && <ConfirmDialouge msg={'Are you sure you want to delete/archive this day?'} onConfirm={handleDeleteDay} onArchive={handleArchiveDay} onCancel={()=>setPending(null)}/> }
            <div className='mt-2 sub-info justify-items-center'>
                <h3>total time : {formatDuration(totalTime)} | total cost : {formatMoney(totalCost,'le')} </h3>
                {overpacked && <p role='alert' className='error-msg'>{errorMsg('You are over 12hr Time limit ')}</p>}
                {overBudget && <p role='alert' className='error-msg'>{errorMsg('You are over budget')}</p> }
            </div>
            <br/>
            <div className='activity-cards ' ref={setNodeRef}>
                <SortableContext items={cards.map(c=>c.id)} strategy={verticalListSortingStrategy}>
                    {cards.map((card)=>(
                    <ActivityCard remTime={720-totalTime} key={card.id} id={card.id} title={card.title} dayId={day.id} category={card.tags} time={card.duration} cost={card.cost} notes={card.notes} />
                    ))}
                </SortableContext>
            <div>
                    <button className='text-gray-500 scale-85' onClick={()=>setShowForm(true)}>+ Add Activity</button>
                </div>
                {showForm &&
                 (<div onPointerDown={e=>e.stopPropagation()}>
                    <ActivityModalCard dayId={day.id} remTime={720-totalTime} onClose={()=>setShowForm(false)}/></div>)}
            </div>
            </div>
        </>
        
    )
}
