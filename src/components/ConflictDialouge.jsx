import { useTrip } from '../context/useTrip'

export const ConflictDialouge = () => {
    const {conflict, resolveConflict} = useTrip()
    if(!conflict)return null

    const mine = conflict.mutation.action.changes ?? {}
    const server = conflict.server ?? {}
  return (
    <div className='fixed inset-0 bg-black/40 flex items-center justify-center'>
        <div role='alertdialog' aria-labelledby='conflict-title' className='accent-border bg-green-100 dark:bg-gray-800 p-4 w-80 flex flex-col gap-3'>
            <h2 id='conflict-title' className='subtext text-lg'>Someone has changed this</h2>
            <div className='text-sm'>
                <p>Yours : {mine.title} - {mine.cost}</p>
                <p>Server : {server.title} - {server.cost} </p>
            </div>
            <div className='flex flex-row gap-2'>
                <button className='bg-blue-400 p-2 text-blue-950 font-semibold rounded-2xl' onClick={()=>resolveConflict('mine')}>Keep Mine</button>
                <button className='sub-info scale-100' onClick={()=>resolveConflict('server')}>Use Server</button>
            </div>
        </div>
    </div>
  )
}
