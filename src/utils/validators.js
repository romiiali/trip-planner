// validateActivity: title required, duration and cost not negative

//add remBalance and remTime later
export default function validate(values, remBalance, remTime ){
    const errors={}
    
    if(!values.title.trim()) errors.title='title cannot be empty'
    if(values.title.trim().length > 80) errors.title='title must be <80 characters long'
    
    const duration = Number(values.duration)
    if(duration>720)  errors.duration='duration must be less than 12 hours'
    else if(!Number.isInteger(duration)) errors.duration='Duration must be in whole minutes'
    if(duration>remTime) errors.duration='duration is too long for remaning time'
    else if(duration<0) errors.duration='duration cannot be a negative number'
    
    const cost = Number(values.cost)
    if(cost>remBalance) errors.cost='Cost is too high for remaning budget balance'
    if (cost<0) errors.cost='Cost cannot be a negative number'

    return errors
}