//the body of the 409 conflict dialog; lazy-loaded and shown inside <Modal> by ConflictHost in Home.jsx
const FIELDS = [
  ['title', 'Title'],
  ['notes', 'Notes'],
  ['duration', 'Duration (min)'],
  ['cost', 'Cost (L.E)'],
  ['tags', 'Tags'],
  ['dayId', 'Day'],
]
const show = (v) => (Array.isArray(v) ? v.join(', ') : (v ?? '-'))
const same = (a, b) => show(a) === show(b)

export const ConflictDialouge = ({ conflict, onResolve }) => {
  const { action } = conflict.mutation
  //edits carry changes, moves carry the target day
  const mine = action.changes ?? (action.toDayId ? { dayId: action.toDayId } : {})
  const server = conflict.server ?? {}
  //only compare fields that this change actually touched
  const rows = FIELDS.filter(([key]) => key in mine || key in server)
  return (
    <div className="p-4 flex flex-col gap-3">
      <h2 id="conflict-title" className="subtext text-lg">
        Someone has changed this
      </h2>
      <p className="text-sm">The server has a different version. Highlighted rows differ.</p>
      <table className="text-sm w-full">
        <thead>
          <tr>
            <th className="text-left">Field</th>
            <th className="text-left">Yours</th>
            <th className="text-left">Server</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([key, label]) => {
            const differs = !same(mine[key], server[key])
            return (
              <tr key={key} className={differs ? 'bg-blue-100 dark:bg-blue-900 font-semibold' : ''}>
                <th scope="row" className="text-left font-normal">
                  {label}
                  {differs && <span className="sr-only"> (different)</span>}
                </th>
                <td>{show(mine[key])}</td>
                <td>{show(server[key])}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="flex flex-row gap-2">
        <button
          type="button"
          className="bg-blue-400 p-2 text-blue-950 font-semibold rounded-2xl"
          onClick={() => onResolve('mine')}
        >
          Keep My Version
        </button>
        <button type="button" className="sub-info scale-100" onClick={() => onResolve('server')}>
          Use Server Version
        </button>
      </div>
    </div>
  )
}
