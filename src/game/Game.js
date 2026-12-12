import {
  BOSS_PLAY_TOP,
  COLORS,
  GAME_HEIGHT,
  GAME_WIDTH,
  MAX_DPR,
  PLAY_BOUNDS,
  PLAYER,
  WAVES,
  WEAPON_NAMES,
} from './config'
import { createPlayer, drawPlayer, tryFirePlayer, updatePlayer } from './player'
import {
  drawEnemyBullets,
  drawPlayerBullets,
  pruneProjectiles,
  spawnEnemyBullet,
  spawnPlayerBullet,
  updateProjectiles,
} from './projectiles'
import { createEnemy, drawEnemy, updateEnemies } from './enemies'
import { createBoss, drawBoss, updateBoss } from './bosses'
import { WaveManager } from './waves'
import { ParticleSystem } from './particles'
import { InputController } from './input'
import { createBackground, createStars, drawStars, updateStars } from './background'
import { angleTo, circleHit, clamp, rand, TAU } from './utils'

/**
 * Núcleo do jogo. Concentra o loop, a orquestração dos sistemas e a renderização.
 * A lógica de cada sistema fica nos módulos importados acima.
 */
export class Game {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas
    this.callbacks = callbacks
    this.ctx = canvas.getContext('2d', { alpha: false })
    this.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    canvas.width = Math.round(GAME_WIDTH * this.dpr)
    canvas.height = Math.round(GAME_HEIGHT * this.dpr)
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.ctx.imageSmoothingEnabled = true
    this.ctx.imageSmoothingQuality = 'high'

    this.input = new InputController({ onEscape: () => this.togglePause() })

    this.player = createPlayer()
    this.playerBullets = []
    this.enemyBullets = []
    this.enemies = []
    this.boss = null
    this.pickups = []
    this.particles = new ParticleSystem()

    this.background = createBackground(GAME_WIDTH, GAME_HEIGHT)
    this.stars = createStars(GAME_WIDTH, GAME_HEIGHT)

    this.wave = null
    this.waveManager = new WaveManager({
      onWaveStart: (wave) => this.handleWaveStart(wave),
      onSpawn: (entry) => this.handleSpawn(entry),
      onWaveComplete: (wave) => this.handleWaveComplete(wave),
      onAllComplete: () => this.handleAllComplete(),
      isBossAlive: () => Boolean(this.boss),
    })

    this.score = 0
    this.time = 0
    this.shake = 0
    this.flash = 0
    this.paused = false
    this.ending = null
    this.endTimer = 0
    this.endExplosionTimer = 0
    this.victoryPoint = null
    this.finished = false
    this.destroyed = false
    this.started = false
    this.raf = 0
    this.lastFrame = 0
    this.hudTimer = 0
    this.lastHudKey = ''
    this.banner = null
    this.bannerId = 0
    this.toast = null
    this.toastId = 0

    this.loop = this.loop.bind(this)
    this.handleVisibility = this.handleVisibility.bind(this)
  }

  start() {
    if (this.started) return
    this.started = true
    document.addEventListener('visibilitychange', this.handleVisibility)
    this.waveManager.start(0)
    this.emitHud(true)
    this.lastFrame = performance.now()
    this.raf = requestAnimationFrame(this.loop)
  }

  destroy() {
    if (this.destroyed) return
    this.destroyed = true
    cancelAnimationFrame(this.raf)
    this.input.destroy()
    document.removeEventListener('visibilitychange', this.handleVisibility)
  }

  loop(timestamp) {
    if (this.destroyed) return
    if (!this.lastFrame) this.lastFrame = timestamp
    const dt = Math.min((timestamp - this.lastFrame) / 1000, 0.05)
    this.lastFrame = timestamp

    if (!this.paused && !this.finished) {
      this.update(dt)
    }

    this.render()
    this.raf = requestAnimationFrame(this.loop)
  }

  update(dt) {
    this.time += dt
    updateStars(this.stars, dt, GAME_WIDTH, GAME_HEIGHT)

    if (this.ending) {
      this.updateEnding(dt)
      return
    }

    const player = this.player
    const bounds = this.boss ? { ...PLAY_BOUNDS, top: BOSS_PLAY_TOP } : PLAY_BOUNDS
    updatePlayer(player, dt, this.input, bounds)

    if (!player.dead) {
      if (this.input.isFiring()) {
        tryFirePlayer(
          player,
          (bullet) => this.playerBullets.push(spawnPlayerBullet(bullet)),
          (x, y) => {
            this.particles.spawnBurst(x, y, {
              count: 3,
              colors: [COLORS.cyan, COLORS.white],
              speed: [40, 140],
              life: [0.08, 0.22],
              size: [1, 2],
              direction: -Math.PI / 2,
              spread: 0.9,
            })
          },
        )
      }

      player.trailTimer -= dt
      if (player.trailTimer <= 0) {
        player.trailTimer = 0.026
        this.particles.spawnTrail(player.x + rand(-7, 7), player.y + 26, COLORS.cyan)
      }
    }

    updateEnemies(this.enemies, dt, player)
    if (this.boss) updateBoss(this.boss, dt, this)

    updateProjectiles(this.playerBullets, dt)
    updateProjectiles(this.enemyBullets, dt)
    pruneProjectiles(this.playerBullets)
    pruneProjectiles(this.enemyBullets)

    this.handleCollisions()
    this.updatePickups(dt)
    this.particles.update(dt)

    this.shake = Math.max(0, this.shake - dt * 28)
    this.flash = Math.max(0, this.flash - dt * 2)

    this.waveManager.update(dt, this.enemies.length)

    this.hudTimer += dt
    if (this.hudTimer >= 0.1) {
      this.hudTimer = 0
      this.emitHud()
    }
  }

  updateEnding(dt) {
    this.particles.update(dt)
    this.shake = Math.max(0, this.shake - dt * 24)
    this.flash = Math.max(0, this.flash - dt * 1.5)
    this.endTimer -= dt

    if (this.ending === 'victory' && this.victoryPoint) {
      this.endExplosionTimer -= dt
      if (this.endExplosionTimer <= 0) {
        this.endExplosionTimer = rand(0.1, 0.28)
        const x = this.victoryPoint.x + rand(-80, 80)
        const y = this.victoryPoint.y + rand(-50, 50)
        this.particles.spawnBurst(x, y, {
          count: 16,
          colors: [COLORS.red, COLORS.orange, COLORS.gold, COLORS.white],
          speed: [60, 320],
          life: [0.3, 0.8],
          size: [1.5, 4],
        })
        this.particles.ring(x, y, {
          color: COLORS.orange,
          endRadius: 70,
          life: 0.5,
          width: 3,
        })
        this.shake = Math.max(this.shake, 7)
      }
    }

    if (this.endTimer <= 0) {
      this.finish(this.ending)
    }
  }

  // ---------------------------------------------------------------------------
  // Ondas e spawns
  // ---------------------------------------------------------------------------

  handleWaveStart(wave) {
    this.wave = wave
    this.showBanner(`ONDA ${wave.id}`, wave.title)
    this.emitHud(true)
  }

  handleSpawn(entry) {
    if (this.ending || this.finished) return
    if (entry.boss) {
      this.boss = createBoss(entry.boss)
      const boss = this.boss
      this.showToast(`${boss.name} ENTROU NA BATALHA`, 'boss')
      this.particles.ring(boss.x, boss.y, {
        color: boss.color,
        startRadius: 20,
        endRadius: 180,
        life: 0.9,
        width: 4,
      })
      this.shake = Math.max(this.shake, 8)
      this.emitHud(true)
      return
    }

    this.enemies.push(createEnemy(entry.enemy, this.player))
  }

  handleWaveComplete(wave) {
    if (this.ending || this.finished) return

    const bonus = 250 * wave.id
    this.score += bonus
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + 12)

    if (wave.id === 4) {
      this.player.weaponLevel = Math.min(PLAYER.maxWeapon, this.player.weaponLevel + 1)
      this.showToast(
        `ONDA 4 CONCLUÍDA · ARMA: ${WEAPON_NAMES[this.player.weaponLevel]}`,
        'reward',
      )
    } else {
      this.showToast(`ONDA ${wave.id} CONCLUÍDA · +${bonus} PTS`, 'wave')
    }

    this.emitHud(true)
  }

  handleAllComplete() {
    if (this.ending || this.finished) return
    if (!this.boss) this.triggerVictory()
  }

  // ---------------------------------------------------------------------------
  // Combate
  // ---------------------------------------------------------------------------

  spawnEnemyBullet(options) {
    spawnEnemyBullet(this.enemyBullets, options)
  }

  damagePlayer(amount) {
    const player = this.player
    if (player.dead || player.invulnerable > 0 || this.ending || this.finished) return

    player.hp = Math.max(0, player.hp - amount)
    player.invulnerable = PLAYER.invulnerability
    this.shake = Math.max(this.shake, 10)
    this.flash = 0.5
    this.particles.spawnBurst(player.x, player.y, {
      count: 18,
      colors: [COLORS.red, COLORS.white, COLORS.cyan],
      speed: [60, 260],
      life: [0.25, 0.6],
      size: [1.4, 3.4],
    })
    this.emitHud(true)

    if (player.hp <= 0) {
      this.triggerDefeat()
    }
  }

  damageEnemy(index, damage, hitX, hitY) {
    const enemy = this.enemies[index]
    if (!enemy) return

    enemy.hp -= damage
    enemy.hitFlash = 0.08
    this.particles.spawnBurst(hitX, hitY, {
      count: 5,
      colors: [COLORS.cyan, COLORS.white],
      speed: [40, 190],
      life: [0.1, 0.3],
      size: [1, 2.4],
      direction: angleTo({ x: hitX, y: hitY }, enemy),
      spread: 1.5,
    })

    if (enemy.hp > 0) return

    const [dead] = this.enemies.splice(index, 1)
    this.score += dead.score
    this.shake = Math.max(this.shake, 4)
    this.particles.spawnBurst(dead.x, dead.y, {
      count: 22,
      colors: [COLORS.red, COLORS.orange, COLORS.white],
      speed: [60, 320],
      life: [0.25, 0.8],
      size: [1.4, 4],
    })
    this.particles.ring(dead.x, dead.y, {
      color: COLORS.orange,
      endRadius: 58,
      life: 0.45,
      width: 2.5,
    })

    if (!this.player.dead && Math.random() < 0.075) {
      this.dropPickup('heal', dead.x, dead.y)
    }
    this.emitHud(true)
  }

  damageBoss(damage, hitX, hitY) {
    const boss = this.boss
    if (!boss || this.ending || this.finished) return

    boss.hp = Math.max(0, boss.hp - damage)
    boss.flash = 0.09
    this.particles.spawnBurst(hitX, hitY, {
      count: 6,
      colors: [boss.color, COLORS.white],
      speed: [40, 210],
      life: [0.12, 0.35],
      size: [1, 2.8],
    })

    if (boss.hp <= 0) {
      this.defeatBoss(boss)
    }
  }

  defeatBoss(boss) {
    this.boss = null
    this.score += boss.score
    this.shake = 22
    this.flash = 0.4
    this.particles.spawnBurst(boss.x, boss.y, {
      count: 70,
      colors: [boss.color, COLORS.orange, COLORS.gold, COLORS.white],
      speed: [80, 480],
      life: [0.4, 1.2],
      size: [1.5, 5.5],
    })
    this.particles.ring(boss.x, boss.y, {
      color: boss.color,
      startRadius: boss.radius,
      endRadius: boss.radius * 4,
      life: 0.9,
      width: 5,
    })
    this.emitHud(true)

    if (boss.kind === 'marcos') {
      this.victoryPoint = { x: boss.x, y: boss.y }
      this.triggerVictory()
      return
    }

    this.player.hp = Math.min(this.player.maxHp, this.player.hp + 20)
    const previousWeapon = this.player.weaponLevel
    this.player.weaponLevel = Math.min(PLAYER.maxWeapon, this.player.weaponLevel + 1)
    this.dropPickup('heal', boss.x, boss.y)
    this.showToast(
      previousWeapon < this.player.weaponLevel
        ? `CRISTION DERROTADO · ARMA: ${WEAPON_NAMES[this.player.weaponLevel]}`
        : 'CRISTION DERROTADO · +20 HP',
      'reward',
    )
  }

  onBossPhase(boss) {
    const phases = ['', 'PRESSÃO', 'SOBRECARGA', 'COLAPSO']
    this.showToast(`MARCOS · FASE ${boss.phase} — ${phases[boss.phase]}`, 'boss')
    this.shake = Math.max(this.shake, 10)
    this.particles.ring(boss.x, boss.y, {
      color: boss.color,
      startRadius: boss.radius,
      endRadius: boss.radius * 3.2,
      life: 0.7,
      width: 4,
    })
  }

  onBossEnraged(boss) {
    this.showToast('CRISTION EM FÚRIA', 'boss')
    this.shake = Math.max(this.shake, 8)
    this.particles.ring(boss.x, boss.y, {
      color: boss.color,
      startRadius: boss.radius,
      endRadius: boss.radius * 3,
      life: 0.7,
      width: 4,
    })
  }

  handleCollisions() {
    const player = this.player

    // Projéteis do jogador contra chefes e inimigos.
    for (let i = this.playerBullets.length - 1; i >= 0; i -= 1) {
      const bullet = this.playerBullets[i]
      let consumed = false

      if (this.boss && circleHit(bullet, this.boss, bullet.radius, this.boss.radius)) {
        this.damageBoss(bullet.damage, bullet.x, bullet.y)
        consumed = true
      } else {
        for (let j = this.enemies.length - 1; j >= 0; j -= 1) {
          const enemy = this.enemies[j]
          if (circleHit(bullet, enemy, bullet.radius, enemy.radius)) {
            this.damageEnemy(j, bullet.damage, bullet.x, bullet.y)
            consumed = true
            break
          }
        }
      }

      if (consumed) this.playerBullets.splice(i, 1)
    }

    // Projéteis inimigos contra o jogador.
    if (!player.dead) {
      for (let i = this.enemyBullets.length - 1; i >= 0; i -= 1) {
        const bullet = this.enemyBullets[i]
        if (circleHit(bullet, player, bullet.radius, player.radius)) {
          this.enemyBullets.splice(i, 1)
          this.damagePlayer(bullet.damage)
        }
      }
    }

    // Contato com inimigos comuns: dano por proximidade, sem projéteis.
    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i]
      if (!circleHit(enemy, player, enemy.radius, player.radius)) continue

      if (player.invulnerable <= 0) {
        this.damagePlayer(enemy.damage)
      }

      const away = angleTo(player, enemy)
      enemy.x += Math.cos(away) * 22
      enemy.y += Math.sin(away) * 22
      this.damageEnemy(i, 20, enemy.x, enemy.y)
    }

    // Contato com chefes.
    if (
      this.boss &&
      !player.dead &&
      circleHit(this.boss, player, this.boss.radius * 0.85, player.radius)
    ) {
      this.damagePlayer(this.boss.contactDamage)
      const away = angleTo(this.boss, player)
      player.x = clamp(player.x + Math.cos(away) * 30, PLAY_BOUNDS.left, PLAY_BOUNDS.right)
      player.y = clamp(player.y + Math.sin(away) * 30, PLAY_BOUNDS.top, PLAY_BOUNDS.bottom)    }

    // Coleta de itens.
    for (let i = this.pickups.length - 1; i >= 0; i -= 1) {
      const pickup = this.pickups[i]
      if (circleHit(pickup, player, pickup.radius, player.radius)) {
        this.pickups.splice(i, 1)
        this.collectPickup(pickup)
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Itens
  // ---------------------------------------------------------------------------

  dropPickup(type, x, y) {
    this.pickups.push({
      type,
      x,
      y,
      radius: 15,
      t: 0,
      phase: rand(0, TAU),
    })
  }

  updatePickups(dt) {
    const player = this.player
    for (let i = this.pickups.length - 1; i >= 0; i -= 1) {
      const pickup = this.pickups[i]
      pickup.t += dt

      const distance = Math.hypot(player.x - pickup.x, player.y - pickup.y)
      if (!player.dead && distance < 180) {
        const pull = 250 * dt
        pickup.x += ((player.x - pickup.x) / Math.max(distance, 1)) * pull
        pickup.y += ((player.y - pickup.y) / Math.max(distance, 1)) * pull
      } else {
        pickup.y += 46 * dt
        pickup.x += Math.sin(pickup.t * 3 + pickup.phase) * 18 * dt
      }

      if (pickup.y > GAME_HEIGHT + 40) {
        this.pickups.splice(i, 1)
      }
    }
  }

  collectPickup(pickup) {
    const player = this.player
    let color = COLORS.green

    if (pickup.type === 'heal') {
      player.hp = Math.min(player.maxHp, player.hp + 24)
      this.showToast('+24 HP · REPARO COLETADO', 'heal')
    } else if (pickup.type === 'weapon') {
      player.weaponLevel = Math.min(PLAYER.maxWeapon, player.weaponLevel + 1)
      color = COLORS.gold
      this.showToast(`ARMA MELHORADA · ${WEAPON_NAMES[player.weaponLevel]}`, 'reward')
    }

    this.score += 50
    this.particles.spawnBurst(pickup.x, pickup.y, {
      count: 14,
      colors: [color, COLORS.white],
      speed: [40, 200],
      life: [0.2, 0.55],
      size: [1.2, 3],
    })
    this.particles.ring(pickup.x, pickup.y, { color, endRadius: 45, life: 0.4, width: 2 })
    this.emitHud(true)
  }

  // ---------------------------------------------------------------------------
  // Fluxo de fim de jogo
  // ---------------------------------------------------------------------------

  triggerDefeat() {
    if (this.ending || this.finished) return
    this.ending = 'defeat'
    this.endTimer = 1.9
    this.player.dead = true
    this.player.hp = 0
    this.shake = 24
    this.flash = 0.7
    this.input.clear()
    this.waveManager.stop()
    this.particles.spawnBurst(this.player.x, this.player.y, {
      count: 60,
      colors: [COLORS.cyan, COLORS.white, COLORS.red],
      speed: [60, 420],
      life: [0.4, 1.1],
      size: [1.5, 5],
    })
    this.particles.ring(this.player.x, this.player.y, {
      color: COLORS.cyan,
      startRadius: 10,
      endRadius: 130,
      life: 0.8,
      width: 4,
    })
    this.emitHud(true)
  }

  triggerVictory() {
    if (this.ending || this.finished) return
    this.ending = 'victory'
    this.endTimer = 2.6
    this.shake = 18
    this.input.clear()
    this.waveManager.stop()
    this.enemyBullets = []
    this.enemies = []
    this.pickups = []
    this.emitHud(true)
  }

  finish(result) {
    if (this.finished) return
    this.finished = true
    this.ending = null
    this.player.dead = true
    this.input.clear()
    this.callbacks.onEnd?.({
      result,
      score: this.score,
      wave: this.wave ? this.wave.id : 1,
    })
    this.emitHud(true)
  }

  // ---------------------------------------------------------------------------
  // Pausa
  // ---------------------------------------------------------------------------

  pause() {
    if (this.paused || this.finished || this.ending) return
    this.paused = true
    this.input.clear()
    this.callbacks.onPauseChange?.(true)
    this.emitHud(true)
  }

  resume() {
    if (!this.paused) return
    this.paused = false
    this.lastFrame = performance.now()
    this.callbacks.onPauseChange?.(false)
    this.emitHud(true)
  }

  togglePause() {
    if (this.paused) {
      this.resume()
    } else {
      this.pause()
    }
  }

  handleVisibility() {
    if (document.hidden && !this.paused && !this.finished && !this.ending) {
      this.pause()
    }
  }

  // ---------------------------------------------------------------------------
  // HUD, banners e notificações
  // ---------------------------------------------------------------------------

  showBanner(title, subtitle) {
    this.banner = { id: (this.bannerId += 1), title, subtitle }
    this.emitHud(true)
  }

  showToast(text, kind = 'info') {
    this.toast = { id: (this.toastId += 1), text, kind }
    this.emitHud(true)
  }

  emitHud(force = false) {
    if (this.destroyed || !this.callbacks.onHud) return

    const wave = this.waveManager.currentWave
    const boss = this.boss
    const hud = {
      hp: Math.ceil(this.player.hp),
      maxHp: this.player.maxHp,
      score: this.score,
      wave: wave ? wave.id : 1,
      waveTotal: WAVES.length,
      waveTitle: wave ? wave.title : '',
      weaponLevel: this.player.weaponLevel,
      weaponName: WEAPON_NAMES[this.player.weaponLevel] ?? '',
      boss: boss
        ? {
            kind: boss.kind,
            name: boss.name,
            subtitle: boss.subtitle,
            hp: Math.max(0, Math.ceil(boss.hp)),
            maxHp: boss.maxHp,
            phase: boss.phase,
            phaseCount: boss.kind === 'marcos' ? 3 : 0,
            enraged: Boolean(boss.enraged),
          }
        : null,
      banner: this.banner,
      toast: this.toast,
    }

    const key = JSON.stringify(hud)
    if (!force && key === this.lastHudKey) return
    this.lastHudKey = key
    this.callbacks.onHud(hud)
  }

  // ---------------------------------------------------------------------------
  // Renderização
  // ---------------------------------------------------------------------------

  render() {
    const ctx = this.ctx
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    ctx.drawImage(this.background, 0, 0, GAME_WIDTH, GAME_HEIGHT)
    drawStars(ctx, this.stars, this.time)

    ctx.save()
    if (this.shake > 0.3) {
      ctx.translate(rand(-this.shake, this.shake) * 0.45, rand(-this.shake, this.shake) * 0.45)
    }

    this.drawPickups(ctx)
    for (const enemy of this.enemies) {
      drawEnemy(ctx, enemy)
    }
    if (this.boss) {
      drawBoss(ctx, this.boss, this.time)
    }

    drawEnemyBullets(ctx, this.enemyBullets)
    drawPlayerBullets(ctx, this.playerBullets, this.time)
    drawPlayer(ctx, this.player, this.time)
    this.particles.draw(ctx)
    ctx.restore()

    if (this.flash > 0) {
      const gradient = ctx.createRadialGradient(
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        GAME_HEIGHT * 0.2,
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        GAME_HEIGHT * 0.78,
      )
      gradient.addColorStop(0, 'rgba(255, 20, 70, 0)')
      gradient.addColorStop(1, `rgba(255, 20, 70, ${Math.min(0.55, this.flash)})`)
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
    }
  }

  drawPickups(ctx) {
    for (const pickup of this.pickups) {
      const isHeal = pickup.type === 'heal'
      const color = isHeal ? COLORS.green : COLORS.gold
      const pulse = 1 + Math.sin(pickup.t * 5 + pickup.phase) * 0.08

      ctx.save()
      ctx.translate(pickup.x, pickup.y)
      ctx.scale(pulse, pulse)

      const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 26)
      aura.addColorStop(0, `${color}66`)
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = aura
      ctx.fillRect(-26, -26, 52, 52)

      ctx.rotate(pickup.t * 1.4)
      ctx.strokeStyle = color
      ctx.lineWidth = 1.4
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.arc(0, 0, 18, 0, TAU)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.rotate(-pickup.t * 1.4)
      ctx.fillStyle = 'rgba(4, 10, 22, 0.9)'
      ctx.beginPath()
      ctx.arc(0, 0, 12, 0, TAU)
      ctx.fill()
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.fillStyle = color
      ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(isHeal ? '+' : '✦', 0, 1)
      ctx.restore()
    }
  }
}
