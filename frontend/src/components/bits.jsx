/** The square-and-dot mark printed on every food packet in India. */
export function DietMark({ vegetarian }) {
  const label = vegetarian ? 'Vegetarian' : 'Non-vegetarian'
  return (
    <svg className="diet-mark" viewBox="0 0 16 16" role="img" aria-label={label}>
      <title>{label}</title>
      <rect x="1" y="1" width="14" height="14" fill="#fff" stroke={vegetarian ? '#1a7f37' : '#9c3a17'} strokeWidth="1.6" />
      {vegetarian ? <circle cx="8" cy="8" r="3.6" fill="#1a7f37" /> : <path d="M8 3.8 12.2 11.6H3.8Z" fill="#9c3a17" />}
    </svg>
  )
}

export function Stepper({ value, max, onChange, label, disabled }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={disabled || value <= 1} aria-label="One less">−</button>
      <output>{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label="One more">+</button>
    </div>
  )
}

export function LoadError({ error, onRetry }) {
  return (
    <div className="load-error" role="alert">
      <p>{error.message}</p>
      <button className="button" onClick={onRetry}>Try again</button>
    </div>
  )
}
