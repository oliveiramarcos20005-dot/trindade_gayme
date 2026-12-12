import { useEffect, useRef } from 'react'
import { Game } from '../game/Game'
import TouchControls from './TouchControls'

/**
 * Monta o canvas e garante um único loop de animação ativo.
 * O game é destruído no cleanup, inclusive no duplo mount do StrictMode.
 */
export default function GameCanvas({ onReady, onHud, onPauseChange, onEnd }) {
  const canvasRef = useRef(null)
  const inputRef = useRef(null)
  const callbacksRef = useRef({ onReady, onHud, onPauseChange, onEnd })

  useEffect(() => {
    callbacksRef.current = { onReady, onHud, onPauseChange, onEnd }
  }, [onReady, onHud, onPauseChange, onEnd])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const game = new Game(canvas, {
      onHud: (hud) => callbacksRef.current.onHud?.(hud),
      onPauseChange: (paused) => callbacksRef.current.onPauseChange?.(paused),
      onEnd: (result) => callbacksRef.current.onEnd?.(result),
    })

    inputRef.current = game.input
    game.start()
    callbacksRef.current.onReady?.(game)

    // Ajuda de depuração disponível apenas em desenvolvimento.
    if (import.meta.env.DEV) {
      window.__brasiruGame = game
    }

    return () => {
      game.destroy()
      if (inputRef.current === game.input) inputRef.current = null
      if (import.meta.env.DEV && window.__brasiruGame === game) {
        delete window.__brasiruGame
      }
      callbacksRef.current.onReady?.(null)
    }
  }, [])

  return (
    <div className="game-canvas">
      <canvas
        ref={canvasRef}
        className="game-canvas__element"
        aria-label="Área de combate do jogo Brasiru"
      />
      <TouchControls inputRef={inputRef} />
    </div>
  )
}
