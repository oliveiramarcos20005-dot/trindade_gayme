export default function HealthBar({ value, max, variant = 'player', segments = 0 }) {
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0

  return (
    <div
      className={`health-bar health-bar--${variant}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
    >
      <span className="health-bar__fill" style={{ width: `${ratio * 100}%` }} />
      <span className="health-bar__shine" />
      {segments > 1 &&
        Array.from({ length: segments - 1 }, (_, index) => (
          <span
            key={index}
            className="health-bar__tick"
            style={{ left: `${((index + 1) / segments) * 100}%` }}
          />
        ))}
    </div>
  )
}
