import { WAVES } from './config'

/**
 * Monta a linha do tempo de spawns de uma onda.
 * Suporta grupos independentes, ondas laterais e chefes agendados.
 */
function buildSchedule(wave) {
  const entries = []

  for (const group of wave.spawns ?? []) {
    for (let i = 0; i < group.count; i += 1) {
      entries.push({
        time: group.at + i * group.interval,
        enemy: { ...group.enemy, side: Boolean(group.side) },
      })
    }
  }

  if (wave.boss) {
    entries.push({ time: wave.boss.at, boss: wave.boss })
  }

  return entries.sort((a, b) => a.time - b.time)
}

/**
 * Máquina de estados das ondas.
 * - ativa: agendando spawns e aguardando a arena ficar limpa
 * - limpa: pequena pausa antes da próxima onda
 * - concluída: fim da campanha
 */
export class WaveManager {
  constructor(callbacks) {
    this.callbacks = callbacks
    this.index = -1
    this.wave = null
    this.schedule = []
    this.cursor = 0
    this.timer = 0
    this.clearTimer = 0
    this.spawnsFinished = false
    this.state = 'idle'
  }

  get currentWave() {
    return this.wave
  }

  start(index = 0) {
    this.startWave(index)
  }

  startWave(index) {
    if (index >= WAVES.length) {
      this.state = 'done'
      this.callbacks.onAllComplete?.()
      return
    }

    this.index = index
    this.wave = WAVES[index]
    this.schedule = buildSchedule(this.wave)
    this.cursor = 0
    this.timer = 0
    this.clearTimer = 0
    this.spawnsFinished = this.schedule.length === 0
    this.state = 'active'
    this.callbacks.onWaveStart?.(this.wave)
  }

  update(dt, aliveEnemies) {
    if (this.state === 'active') {
      this.timer += dt

      while (this.cursor < this.schedule.length && this.schedule[this.cursor].time <= this.timer) {
        const entry = this.schedule[this.cursor]
        this.cursor += 1
        this.callbacks.onSpawn?.(entry)
      }

      if (!this.spawnsFinished && this.cursor >= this.schedule.length) {
        this.spawnsFinished = true
      }

      const bossAlive = Boolean(this.callbacks.isBossAlive?.())
      if (this.spawnsFinished && aliveEnemies === 0 && !bossAlive) {
        this.state = 'cleared'
        this.clearTimer = 1.7
        this.callbacks.onWaveComplete?.(this.wave)
      }
    } else if (this.state === 'cleared') {
      this.clearTimer -= dt
      if (this.clearTimer <= 0) {
        if (this.index + 1 < WAVES.length) {
          this.startWave(this.index + 1)
        } else {
          this.state = 'done'
          this.callbacks.onAllComplete?.()
        }
      }
    }
  }

  stop() {
    this.state = 'done'
    this.schedule = []
    this.spawnsFinished = true
  }
}
