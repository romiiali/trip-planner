import { newCard } from '../context/tripReducer'
import { activityCategories } from '../utils/helpers'

const places = ['Pyramids of Giza','Egyptian Museum','Khan el-Khalili','Al-Azhar Park','Nile cruise','Citadel of Saladin','Coptic Cairo','Koshary lunch','Cairo Tower','Hotel check-in']

//builds a big trip (default 5 days x 200 cards = 1000 cards) to test the virtualized lists
export function makeSeedTrip(dayCount = 5, cardsPerDay = 200){
    const cards = {}
    const days = []
    for(let d = 0; d < dayCount; d++){
        const cardIds = []
        for(let i = 0; i < cardsPerDay; i++){
            const card = newCard({
                title: `${places[i % places.length]} #${i + 1}`,
                notes: `Seeded activity ${i + 1} for day ${d + 1}`,
                duration: 15 + (i % 8) * 15,
                cost: (i % 10) * 20,
                tags: [activityCategories[i % activityCategories.length]],
            })
            cards[card.id] = card
            cardIds.push(card.id)
        }
        days.push({ id: crypto.randomUUID(), title: `Day ${d + 1}`, cardIds, archived: false, version: 1, lastModifiedAt: Date.now() })
    }
    return { budget: 1000000, days, cards }
}
