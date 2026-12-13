export const ErrorComponent = ({ errors }) => {
  if (Object.entries(errors).length === 0) return null
  return (
    <div role="alert">
      {Object.entries(errors).map(([key, value]) => (
        <div key={key} className="error-msg">
          <p>{value} !!</p>
        </div>
      ))}
    </div>
  )
}
