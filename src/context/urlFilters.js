import { useEffect, useState } from "react"

const readUrl = ()=>{
    const p= new URLSearchParams(window.location.search)
    //we grab the url and get the q search query and the tags form the url itself
    return{q: p.get('q')??'', tag:p.get('tag')??''}
}

export function useUrlFilters(){
    const [filters,setFilters] = useState(readUrl)

    useEffect(()=>{
        const p = new URLSearchParams()
        if(filters.q) p.set('q',filters.q)
        if(filters.tag) p.set('tag',filters.tag)
        const search = p.toString()
        const url = window.location.pathname + (search? `?${search}` : '')
        window.history.replaceState(null,'',url)
    },[filters])

    useEffect(()=>{
        const onPop=()=> setFilters(readUrl())
        window.addEventListener('popstate',onPop)
        return ()=> window.removeEventListener('popstate',onPop)
    },[])

    return[filters,setFilters]
}

