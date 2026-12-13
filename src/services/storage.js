const KEY = 'trip-planner'

export function loadTrip(){
    try{
        return JSON.parse(localStorage.getItem(KEY))
    }catch{
        return null
    }
}
export function saveTrip(trip){
    try{
        localStorage.setItem(KEY, JSON.stringify(trip))
    }catch(error){
        console.error('couldnt save', error)
    }
}

export const loadQueue = ()=>{
    try{
        return JSON.parse(localStorage.getItem('trip-queue'))?? []
    }catch{
        return []
    }
}
export const saveQueue = (q)=> localStorage.setItem('trip-queue' , JSON.stringify(q))
