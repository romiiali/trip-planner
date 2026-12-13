//edits a days name inline

import { useState } from 'react'

export const InlineEditor = ({ value, label, onSave }) => {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  const start = () => {
    setDraft(value)
    setEditing(true)
  }
  const cancel = () => {
    setEditing(false)
  }
  const save = () => {
    const t = draft.trim()
    if (t && t !== value) onSave(t)
    setEditing(false)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter') save()
    if (e.key === 'Escape') cancel()
  }
  if (!editing) {
    return (
      <button aria-label={`Rename ${value}`} type="button" onClick={start}>
        {value}
      </button>
    )
  }

  return (
    <div>
      {/* focused from the ref callback: the input only appears after the user clicks rename */}
      <input
        aria-label={label}
        ref={(el) => el?.focus()}
        className="hover:cursor-pointer hover:bg-gray-600"
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={save}
      />
    </div>
  )
}
