//format duration to get from minutes to hours / minutes
export function formatDuration(time){
    const total = Math.max(0,Math.round(time))
    const hours = Math.floor(total/60)
    const minutes = total%60
    if(hours && minutes)return `${hours}h ${minutes}min`
    if(hours)return `${hours}h `
    return `${minutes}min `
}

//daytotals function that returns total of duration and total of cost form all cards using redce 

export function dayTotals(cards=[]){
    return cards.reduce(
        (totals,card)=>({
            duration: totals.duration + (card.duration ?? 0),
            cost: totals.cost + (card.cost ?? 0)
        }),{duration:0 , cost:0}
    )
}

const rates={
    usd:{rate:55.5, symbol:'$'},
    euro:{rate:58.48, symbol:'€'},
    le:{rate:1,symbol:'£'}
}
export function formatMoney(amount, currency){
    //usd , le , euro
    const curr= String(currency).toLowerCase()
    const entry = rates[curr]
    if(!entry)return `unknown currency`
    const n = Number(amount)
    if(n<=0)return `${entry.symbol} 0`
    const value=Math.round((n*entry.rate)*100)/100
    return`${entry.symbol} ${value}`
}
export function createCard(cardInfo) {
    return {
        id: crypto.randomUUID(),
        title: cardInfo.title.trim(),
        notes: cardInfo.notes,
        duration: Number(cardInfo.duration) || 0,
        cost: Number(cardInfo.cost) || 0,
        tags: cardInfo.tags,
        version: 1,
        lastModifiedAt: Date.now(),
        }
}


export const activityCategories = ['Transit','Food','Sightseeing','Hotel']

export function errorMsg(msg){
    return `<div className="error-msg"> {msg} </div>`
}

