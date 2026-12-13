export const serverControl = {mode : 'ok'}
import { http, HttpResponse, delay } from "msw"
export const handler = [
    http.post('/api/mutations' , async({request})=>{
        const mutation = await request.json()
        await delay(800)
        if(serverControl.mode==='500'){
            return HttpResponse.json({error : 'Server error'},{status : 500})
        }
        if(serverControl.mode==='409' && !mutation.force){
            const mine = mutation.action.changes ?? {}
            return HttpResponse.json(
                {error : 'Conflict', serverVersion:{...mine , title : `${mine.title ?? 'Item'} (server)`, cost: 999}}, {status:409}
            )
        }
        return HttpResponse.json({ok:true})
    })
]

