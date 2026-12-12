
export const ErrorComponent = ({errors}) => {
    if(Object.entries(errors).length===0)return null
  return (
    <div role='alert'>
        {Object.entries(errors).map(([key,value])=>(
          <div className="error-msg">
            <p key={key}>{value} !!</p>
          </div>))}
    </div>
  )
}
export function errorMsg(msg){
    return (<div className="error-msg"> {msg} </div>)
}