import React from 'react'
import { activityCategories } from '../utils/helpers'
import { useTrip } from '../context/useTrip'
export const ToolBar = () => {
  const {state} = useTrip()
  return (
    <div className='flex flex-row justify-between gap-2 mt-3.5'>
        <form className=''>
            <label htmlFor='search-activities' className='subtext p-2 '>Search Activities</label>
            <input placeholder='search...' className=' border-2 border-gray-500 ' type='search' name='search-activities' id='search-activities'/>
        </form>
        <div className='flex flex-row gap-2 '>
            {activityCategories.map((cat)=>(<p key={cat} className='highlight-filter'>{cat}</p>))}
        </div>
        
        <p className=' subtext '>{Object.keys(state.cards).length} activities</p>
    </div>
  )
}
