//pop up to confirm deleteing a day or activity

export const ConfirmDialouge = ({ msg, onConfirm, onCancel, onArchive }) => {
  return (
    <div className="flex flex-col gap-2 border-red-700 border-2 rounded-2xl p-1 m-2 ">
      <p>{msg}</p>
      <div>
        <button className="bg-red-400 p-2 text-red-950 font-semibold m-1 rounded-2xl" onClick={onConfirm}>
          Delete
        </button>
        {onArchive && (
          <button className="bg-blue-400 p-2 text-blue-950 font-semibold m-1 rounded-2xl" onClick={onArchive}>
            Archive
          </button>
        )}
        <button className="scale-85 " onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  )
}
