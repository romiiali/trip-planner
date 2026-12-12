import { useTrip } from '../context/useTrip'
import { formatMoney } from '../utils/helpers'

export const Header = () => {
  const {state} = useTrip()
  const spent = Object.values(state.cards).reduce((s,c)=> s+c.cost,0)
  return (
    <div className=' flex flex-row flex-wrap justify-between  bg-green-200 rounded p-2 '>
        <h1 className='text-2xl font-bold text-blue-400 shadow-green-900 shadow-2xl rounded '>My cairo trip</h1>
        <h3>Spent {formatMoney(spent,'le')}/{formatMoney(state.budget,'le')} </h3>
        <select className='border-2 border-gray-400 rounded'>
            <option value='USD' className='option'>USD $</option>
            <option value='LE' className='option'>L.E </option>
            <option value='EUR' className='option'>EUR $</option>
        </select>
        <button className='toggle-btn rounded-2xl'>Toggle for darkMode</button>
    </div>
  )
}
