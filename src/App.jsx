import { useCallback, useRef, useState } from 'react'
import EndScreen from './components/EndScreen'
import GameCanvas from './components/GameCanvas'
import HUD from './components/HUD'
import MenuScreen from './components/MenuScreen'
import PauseScreen from './components/PauseScreen'
import { PORTRAIT, WAVES } from './game/config'
import { loadHighScore, saveHighScore } from './game/score'
import './App.css'

const INITIAL_HUD = {
  hp: 100,
  maxHp: 100,
  score: 0,
  wave: 1,
  waveTotal: WAVES.length,
  waveTitle: '',
  weaponLevel: 1,
  weaponName: 'PULSO SIMPLES',
  boss: null,
  banner: null,
  toast: null,
}

export default function App() {
  const [screen, setScreen] = useState('menu')
  const [runId, setRunId] = useState(0)
  const [hud, setHud] = useState(INITIAL_HUD)
  const [best, setBest] = useState(() => loadHighScore())
  const [endResult, setEndResult] = useState(null)
  const gameRef = useRef(null)

  const startGame = useCallback(() => {
    setEndResult(null)
    setHud(INITIAL_HUD)
    setRunId((current) => current + 1)
    setScreen('playing')
  }, [])

  const handleReady = useCallback((game) => {
    gameRef.current = game
  }, [])

  const handleHud = useCallback((nextHud) => {
    setHud(nextHud)
  }, [])

  const handlePauseChange = useCallback((paused) => {
    setScreen((current) => {
      if (current !== 'playing' && current !== 'paused') return current
      return paused ? 'paused' : 'playing'
    })
  }, [])

  const handleEnd = useCallback(
    (result) => {
      const newRecord = result.score > best
      if (newRecord) {
        saveHighScore(result.score)
        setBest(result.score)
      }
      setEndResult({ ...result, newRecord })
      setScreen(result.result === 'victory' ? 'victory' : 'gameover')
    },
    [best],
  )

  const goToMenu = useCallback(() => {
    setScreen('menu')
    setHud(INITIAL_HUD)
    setEndResult(null)
  }, [])

  const closeOverlays = screen === 'menu'

  return (
    <div className="app">
      <div className="app__backdrop" aria-hidden="true" />
      <main className={`game-shell${PORTRAIT ? ' game-shell--portrait' : ''}`}>
        <div className="game-frame">
          <div className={`game-stage${PORTRAIT ? ' game-stage--portrait' : ''}`}>
            {closeOverlays ? (
              <MenuScreen best={best} onStart={startGame} />
            ) : (
              <>
                <GameCanvas
                  key={runId}
                  onReady={handleReady}
                  onHud={handleHud}
                  onPauseChange={handlePauseChange}
                  onEnd={handleEnd}
                />

                {(screen === 'playing' || screen === 'paused') && (
                  <HUD hud={hud} best={best} onPause={() => gameRef.current?.pause()} />
                )}

                {screen === 'paused' && (
                  <PauseScreen
                    onResume={() => gameRef.current?.resume()}
                    onRestart={startGame}
                    onMenu={goToMenu}
                  />
                )}

                {(screen === 'gameover' || screen === 'victory') && endResult && (
                  <EndScreen
                    victory={screen === 'victory'}
                    score={endResult.score}
                    wave={endResult.wave}
                    waveTotal={WAVES.length}
                    best={best}
                    newRecord={endResult.newRecord}
                    onRestart={startGame}
                    onMenu={goToMenu}
                  />
                )}
              </>
            )}
          </div>
        </div>

        <footer className="app__footer">
          <div className="app__footer-keys">
            <span>
              <kbd>W</kbd>
              <kbd>A</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd> mover
            </span>
            <span>
              <kbd>ESPAÇO</kbd> atirar
            </span>
            <span>
              <kbd>ESC</kbd> pausar
            </span>
          </div>
          <span className="app__footer-brand">BRASIRU · DEFESA ORBITAL</span>
        </footer>
      </main>
    </div>
  )
}
