import { useEffect, useState } from 'react'
import { useTrip } from '../context/useTrip'
import { formatMoney } from '../utils/helpers'

export const Header = () => {
  const {state} = useTrip()
  const spent = Object.values(state.cards).reduce((s,c)=> s+c.cost,0)
  //remember the choice in localstorage, put the .dark class on <html> so all dark: classes switch
  const [dark,setDark]=useState(()=>localStorage.getItem('theme')==='dark')
  useEffect(()=>{
    document.documentElement.classList.toggle('dark',dark)
    localStorage.setItem('theme', dark?'dark':'light')
  },[dark])
  return (
    <div className=' flex flex-row flex-wrap items-center justify-between gap-2 bg-green-200 dark:bg-green-900 rounded p-2 '>
        <h1 className='text-2xl font-bold text-blue-400 shadow-green-900 shadow-2xl rounded '>My cairo trip</h1>
        <h3>Spent {formatMoney(spent,'le')}/{formatMoney(state.budget,'le')} </h3>
        <select className='border-2 border-gray-400 rounded dark:bg-gray-800'>
            <option value='USD' className='option'>USD $</option>
            <option value='LE' className='option'>L.E </option>
            <option value='EUR' className='option'>EUR $</option>
        </select>
        <button type='button' className='toggle-btn rounded-2xl' aria-pressed={dark} onClick={()=>setDark(d=>!d)}>{dark?'Light mode':'Dark mode'}</button>
    </div>
  )
}
