import { HIGH_SCORE_KEY } from './config'

/** Lê o recorde salvo, tolerando navegadores com LocalStorage bloqueado. */
export function loadHighScore() {
  try {
    const value = Number(window.localStorage.getItem(HIGH_SCORE_KEY))
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  } catch {
    return 0
  }
}

/** Persiste o recorde apenas quando ele é maior que o valor salvo. */
export function saveHighScore(score) {
  try {
    const current = Number(window.localStorage.getItem(HIGH_SCORE_KEY)) || 0
    if (score > current) {
      window.localStorage.setItem(HIGH_SCORE_KEY, String(Math.floor(score)))
    }
  } catch {
    // LocalStorage indisponível: o jogo continua funcionando sem recorde persistente.
  }
}
