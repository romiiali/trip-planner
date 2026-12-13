//make a card that pops up to add a new card --> if called by add activity button
//or edits a card if ---> press edit activity button
//shows a form with 5 feilds for TITLE - NOTES - DURATION - COST - TAGS

import { useState } from 'react'
import validate from '../utils/validators'
import { useTrip } from '../context/useTrip'
import { ErrorComponent } from './ErrorComponent'
import { activityCategories, createCard } from '../utils/helpers'

const empty = {
  title: '',
  notes: '',
  duration: '',
  cost: '',
  tags: [],
}

export const ActivityModalCard = ({ dayId, card, onClose, remTime }) => {
  const { state, mutate } = useTrip()
  const isEdit = Boolean(card)
  const [inputValues, setInputValues] = useState(
    isEdit
      ? {
          title: card.title,
          notes: card.notes ?? '',
          duration: card.duration,
          cost: card.cost,
          tags: card.tags ?? [],
        }
      : empty,
  )
  const [errors, setErrors] = useState({})

  //i want that when i press submit the inputvalues are sent to the validator and if the errors return back then we display the erorrs if there are no errors then we save dispatch add-card
  const handleSubmit = (e) => {
    e.preventDefault()
    const time = isEdit ? remTime + card.duration : remTime

    const errs = validate(inputValues, state.budget, time)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    if (isEdit) {
      mutate({
        type: 'edit_card',
        cardId: card.id,
        changes: {
          title: inputValues.title.trim(),
          notes: inputValues.notes,
          duration: Number(inputValues.duration) || 0,
          cost: Number(inputValues.cost) || 0,
          tags: inputValues.tags,
        },
      })
    } else {
      mutate({ type: 'add_card', dayId, card: createCard(inputValues) })
    }

    onClose()
  }

  const handleChange = (e) => {
    setInputValues((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }
  const handleCheckboxChange = (event) => {
    const { value, checked } = event.target
    setInputValues((prev) => ({
      ...prev,
      tags: checked ? [...prev.tags, value] : prev.tags.filter((t) => t !== value),
    }))
  }

  return (
    <div>
      <ErrorComponent errors={errors} />
      <form
        onSubmit={handleSubmit}
        className="flex flex-col border-2 border-blue-500 p-2 rounded-2xl bg-green-200 text-blue-800 dark:bg-green-950 dark:text-blue-300 mb-2 font-semibold"
      >
        <label>{isEdit ? 'Edit Activity' : 'Add activity'}</label>
        <input
          className="input-box "
          name="title"
          type="text"
          placeholder="enter activity title..."
          value={inputValues.title}
          onChange={handleChange}
        />

        <label htmlFor="act-notes">Notes</label>
        <textarea
          id="act-notes"
          className="input-box"
          name="notes"
          type="text"
          value={inputValues.notes}
          onChange={handleChange}
        />

        <label htmlFor="act-duration">Duration</label>
        <input
          id="act-duration"
          className="input-box "
          name="duration"
          type="number"
          value={inputValues.duration}
          onChange={handleChange}
        />

        <label htmlFor="act-cost">Cost</label>
        <input
          id="act-cost"
          className="input-box "
          name="cost"
          type="number"
          value={inputValues.cost}
          onChange={handleChange}
        />
        <div className="flex flex-row gap-3 ">
          {activityCategories.map((act) => (
            <div key={act} className="highlight-filter">
              <label className="custom-control-label p-1" htmlFor={`tag-${act}`}>
                {act}
              </label>
              <input
                id={`tag-${act}`}
                type="checkbox"
                value={act}
                checked={inputValues.tags.includes(act)}
                onChange={handleCheckboxChange}
              />
            </div>
          ))}
        </div>
        <div className="flex flex-row gap-3 mt-2 ">
          <button
            className=" bg-red-700 rounded-2xl p-2 m-3 font-semibold text-white"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button className=" bg-green-700 rounded-2xl p-2 m-3 font-semibold text-white" type="submit">
            {isEdit ? 'Save Changes' : 'Add Activity'}
          </button>
        </div>
      </form>
    </div>
  )
}
