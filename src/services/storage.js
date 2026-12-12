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