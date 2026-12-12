import { useRef, useState } from 'react'

/**
 * Joystick virtual + botão de tiro para dispositivos de toque.
 * Visível apenas via CSS em telas com ponteiro grosso (ou telas estreitas).
 */
export default function TouchControls({ inputRef }) {
  const padRef = useRef(null)
  const pointerRef = useRef(null)
  const [stick, setStick] = useState({ x: 0, y: 0 })
  const [autoFire, setAutoFire] = useState(false)

  const moveStick = (event) => {
    const pad = padRef.current
    if (!pad) return

    const rect = pad.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const limit = rect.width * 0.31
    let dx = event.clientX - centerX
    let dy = event.clientY - centerY
    const length = Math.hypot(dx, dy)

    if (length > limit) {
      dx = (dx / length) * limit
      dy = (dy / length) * limit
    }

    setStick({ x: dx, y: dy })
    inputRef.current?.setTouchVector(dx / limit, dy / limit)
  }

  const handleStickDown = (event) => {
    event.preventDefault()
    pointerRef.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    moveStick(event)
  }

  const handleStickMove = (event) => {
    if (pointerRef.current !== event.pointerId) return
    moveStick(event)
  }

  const releaseStick = (event) => {
    if (pointerRef.current !== event.pointerId) return
    pointerRef.current = null
    setStick({ x: 0, y: 0 })
    inputRef.current?.setTouchVector(0, 0)
  }

  const toggleAutoFire = () => {
    setAutoFire((current) => {
      const next = !current
      inputRef.current?.setAutoFire(next)
      return next
    })
  }

  return (
    <div className="touch-controls">
      <div
        ref={padRef}
        className="touch-stick"
        onPointerDown={handleStickDown}
        onPointerMove={handleStickMove}
        onPointerUp={releaseStick}
        onPointerCancel={releaseStick}
        onLostPointerCapture={releaseStick}
        role="presentation"
      >
        <span className="touch-stick__ring" />
        <span className="touch-stick__knob" style={{ transform: `translate(${stick.x}px, ${stick.y}px)` }} />
      </div>

      <div className="touch-actions">
        <button
          type="button"
          className={`touch-auto ${autoFire ? 'is-active' : ''}`}
          onClick={toggleAutoFire}
          aria-pressed={autoFire}
        >
          AUTO
        </button>
        <button
          type="button"
          className="touch-fire"
          onPointerDown={(event) => {
            event.preventDefault()
            event.currentTarget.setPointerCapture(event.pointerId)
            inputRef.current?.setTouchFire(true)
          }}
          onPointerUp={() => inputRef.current?.setTouchFire(false)}
          onPointerCancel={() => inputRef.current?.setTouchFire(false)}
          onLostPointerCapture={() => inputRef.current?.setTouchFire(false)}
        >
          FOGO
        </button>
      </div>
    </div>
  )
}
