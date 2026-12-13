export async function sendMutation(mutation) {
    const res = await fetch('/api/mutations',{
        method : 'POST',
        headers : {'Content-Type':'application/json'},
        body : JSON.stringify(mutation)
    })
    if(!res.ok){
        const body = await res.json().catch(()=>({}))
        const error = new Error ('Request Failed')
        error.status = res.status
        error.serverVersion = body.serverVersion
        throw error
    }
    return res.json()
}