const MOVE_KEYS = {
  KeyW: [0, -1],
  KeyS: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
}

const BLOCKED_KEYS = new Set([...Object.keys(MOVE_KEYS), 'Space'])

/**
 * Teclado + controles de toque.
 * O vetor de toque é definido pelo joystick virtual; o teclado é somado a ele.
 */
export class InputController {
  constructor({ onEscape } = {}) {
    this.onEscape = onEscape
    this.keys = new Set()
    this.touchVector = { x: 0, y: 0 }
    this.touchFire = false
    this.autoFire = false
    this.destroyed = false

    this.handleKeyDown = this.handleKeyDown.bind(this)
    this.handleKeyUp = this.handleKeyUp.bind(this)
    this.handleBlur = this.handleBlur.bind(this)

    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
    window.addEventListener('blur', this.handleBlur)
  }

  handleKeyDown(event) {
    if (event.code === 'Escape') {
      if (!event.repeat) this.onEscape?.()
      return
    }
    if (BLOCKED_KEYS.has(event.code)) {
      event.preventDefault()
      this.keys.add(event.code)
    }
  }

  handleKeyUp(event) {
    if (BLOCKED_KEYS.has(event.code)) {
      this.keys.delete(event.code)
    }
  }

  handleBlur() {
    this.keys.clear()
  }

  getMoveVector() {
    let x = this.touchVector.x
    let y = this.touchVector.y
    for (const code of this.keys) {
      const direction = MOVE_KEYS[code]
      if (direction) {
        x += direction[0]
        y += direction[1]
      }
    }
    const length = Math.hypot(x, y)
    if (length > 1) {
      x /= length
      y /= length
    }
    return { x, y }
  }

  isFiring() {
    return this.keys.has('Space') || this.touchFire || this.autoFire
  }

  setTouchVector(x, y) {
    this.touchVector.x = x
    this.touchVector.y = y
  }

  setTouchFire(value) {
    this.touchFire = Boolean(value)
  }

  setAutoFire(value) {
    this.autoFire = Boolean(value)
  }

  clear() {
    this.keys.clear()
    this.touchVector.x = 0
    this.touchVector.y = 0
    this.touchFire = false
    this.autoFire = false
  }

  destroy() {
    this.destroyed = true
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
    window.removeEventListener('blur', this.handleBlur)
  }
}
