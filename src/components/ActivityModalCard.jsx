//make a card that pops up to add a new card --> if called by add activity button
//or edits a card if ---> press edit activity button
//shows a form with 5 feilds for TITLE - NOTES - DURATION - COST - TAGS

import {  useState } from 'react'
import validate from '../utils/validators'
import { useTrip } from '../context/useTrip'
import { ErrorComponent } from './ErrorComponent'
import { activityCategories, createCard } from '../utils/helpers'


export const ActivityModalCard = ({dayId, onClose, remTime}) => {
    const {state, dispatch} = useTrip()
    const [inputValues, setInputValues]=useState({title:'', notes:'', duration:'', cost:'', tags:[]})
    const [errors,setErrors]=useState({})
    //i want that when i press submit the inputvalues are sent to the validator and if the errors return back then we display the erorrs if there are no errors then we save dispatch add-card
    const handleSubmit = e =>{
        // preventDefault, validates, and then saves.
        e.preventDefault()
        const errs = validate(inputValues, state.budget, remTime)
        setErrors(errs)
        if (Object.keys(errs).length > 0) return
        dispatch({type:'add_card', dayId, card:createCard(inputValues)})
        onClose()
    }

    const handleChange= (e)=>{
        setInputValues(prev=>({...prev, [e.target.name] : e.target.value})); 
    }
    const handleCheckboxChange = (event)=> {
        const {value,checked}=event.target
        setInputValues(prev=>({
            ...prev,
            tags: checked ? [...prev.tags,value] : prev.tags.filter(t=> t!== value)
        }))
    };

    return (
        <div>
            <ErrorComponent errors={errors}/>
            <form onSubmit={handleSubmit} className='flex flex-col border-2 border-blue-500 p-2 rounded-2xl bg-green-200 text-blue-600 mb-2 font-semibold'>
                <label>Activity form</label>
                <input className='border-2 bg-green-200 text-blue-600 rounded-2xl p-1 mb-2 ' name='title' type='text' placeholder='enter activity title...' value={inputValues.title} onChange={handleChange}/>

                <label>Notes</label>
                <textarea className='border-2 bg-green-200 text-blue-600 rounded-2xl p-1 ' name='notes'  type="text" value={inputValues.notes} onChange={handleChange}/>

                <label>Duration</label>
                <input className='border-2 bg-green-200 text-blue-600 rounded-2xl p-1 mb-2 ' name='duration' type='number' value={inputValues.duration} onChange={handleChange}/>

                <label>Cost</label>
                <input className='border-2 bg-green-200 text-blue-600 rounded-2xl p-1 mb-2 ' name='cost' type='number' value={inputValues.cost} onChange={handleChange}/>
                <div className='flex flex-row gap-3 '>
                    {activityCategories.map((act)=>(
                        <div key={act} className='highlight-filter'>
                            <label className="custom-control-label p-1" htmlFor={`tag-${act}`}>{act}</label>
                            <input id={`tag-${act}`} type='checkbox' value={act} checked={inputValues.tags.includes(act)} onChange={handleCheckboxChange}/>
                        </div>
                    ))}
                </div>
                <div className='flex flex-row gap-3 mt-2 '>
                        <button className=' bg-red-500 rounded-2xl p-2 m-3 font-semibold text-white' type='button' onClick={onClose}>Cancel</button>
                        <button className=' bg-green-500 rounded-2xl p-2 m-3 font-semibold text-white' type='submit'>Submit activity info</button>
                </div>
            </form>
        </div>
    )
}
