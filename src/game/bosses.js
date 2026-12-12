import { COLORS, GAME_WIDTH, PORTRAIT } from './config'
import { drawSprite, getPortraitSprite } from './assets'
import { angleTo, clamp, rand, TAU } from './utils'

const CRISTION_Y = PORTRAIT ? 320 : 132
const MARCOS_Y = PORTRAIT ? 344 : 158

const BOSS_INFO = {
  cristion: {
    name: 'CRISTION',
    subtitle: 'MINIBOSS',
    color: COLORS.violet,
    portraitSize: 104,
    contactDamage: 16,
    bulletKind: 'cristionShot',
  },
  marcos: {
    name: 'MARCOS',
    subtitle: 'CHEFÃO FINAL',
    color: COLORS.red,
    portraitSize: 164,
    contactDamage: 22,
    bulletKind: 'marcosShot',
  },
}

const MARCOS_PHASE_COLORS = ['#ff4d6d', '#fb923c', '#facc15']

export function createBoss(def) {
  const info = BOSS_INFO[def.kind]
  return {
    kind: def.kind,
    name: info.name,
    subtitle: info.subtitle,
    color: info.color,
    portraitSize: info.portraitSize,
    contactDamage: info.contactDamage,
    bulletKind: info.bulletKind,
    hp: def.hp,
    maxHp: def.hp,
    score: def.score,
    radius: def.radius ?? 46,
    x: GAME_WIDTH / 2,
    y: def.kind === 'marcos' ? MARCOS_Y : CRISTION_Y,
    t: 0,
    aimTimer: 1.6,
    ringTimer: 3.2,
    spiralTimer: 0.6,
    spiralAngle: 0,
    pattern: 0,
    phase: 1,
    flash: 0,
    enraged: false,
  }
}

function fireFan(game, boss, centerAngle, count, spread, speed, damage) {
  for (let i = 0; i < count; i += 1) {
    const offset = count === 1 ? 0 : -spread / 2 + (spread * i) / (count - 1)
    const angle = centerAngle + offset
    game.spawnEnemyBullet({
      x: boss.x + Math.cos(angle) * boss.radius * 0.55,
      y: boss.y + Math.sin(angle) * boss.radius * 0.55,
      angle,
      speed,
      damage,
      kind: boss.bulletKind,
    })
  }
  game.particles.spawnBurst(boss.x, boss.y + boss.radius * 0.4, {
    count: 6,
    colors: [boss.color, COLORS.white],
    speed: [30, 130],
    life: [0.2, 0.45],
    size: [1.2, 2.6],
    direction: centerAngle,
    spread: 1.2,
  })
}

function fireRadial(game, boss, count, speed, damage, offset = 0) {
  for (let i = 0; i < count; i += 1) {
    const angle = offset + (TAU * i) / count
    game.spawnEnemyBullet({
      x: boss.x + Math.cos(angle) * boss.radius * 0.5,
      y: boss.y + Math.sin(angle) * boss.radius * 0.5,
      angle,
      speed,
      damage,
      kind: boss.bulletKind,
    })
  }
  game.particles.ring(boss.x, boss.y, {
    startRadius: boss.radius * 0.6,
    endRadius: boss.radius * 2.1,
    life: 0.5,
    width: 2.5,
    color: boss.color,
  })
}

function updateCristion(boss, dt, game) {
  const player = game.player
  boss.t += dt
  boss.x = GAME_WIDTH / 2 + Math.sin(boss.t * 0.62) * GAME_WIDTH * 0.32
  boss.y = CRISTION_Y + Math.sin(boss.t * 1.5) * 16
  boss.flash = Math.max(0, boss.flash - dt)

  const healthRatio = boss.hp / boss.maxHp
  if (healthRatio <= 0.45 && !boss.enraged) {
    boss.enraged = true
    game.onBossEnraged?.(boss)
  }

  boss.aimTimer -= dt * (boss.enraged ? 1.35 : 1)
  if (boss.aimTimer > 0 || !player || player.dead) return

  const targetAngle = angleTo(boss, player)
  const pattern = boss.pattern % 3
  boss.pattern += 1

  if (pattern === 0) {
    // Leque mirado.
    fireFan(game, boss, targetAngle, boss.enraged ? 5 : 3, 0.3, 235, 10)
    boss.aimTimer = 1.65
  } else if (pattern === 1) {
    // Cortina direcionada para baixo.
    fireFan(game, boss, Math.PI / 2, boss.enraged ? 7 : 5, 0.44, 195, 10)
    boss.aimTimer = 1.95
  } else {
    // Rajada focada e rápida.
    fireFan(game, boss, targetAngle, boss.enraged ? 3 : 2, 0.08, 310, 11)
    boss.aimTimer = boss.enraged ? 1.05 : 1.35
  }
}

function updateMarcos(boss, dt, game) {
  const player = game.player
  boss.t += dt
  boss.x = GAME_WIDTH / 2 + Math.sin(boss.t * 0.42) * GAME_WIDTH * 0.34
  boss.y = MARCOS_Y + Math.sin(boss.t * 1.15) * 14
  boss.flash = Math.max(0, boss.flash - dt)

  const ratio = boss.hp / boss.maxHp
  const nextPhase = ratio > 0.66 ? 1 : ratio > 0.33 ? 2 : 3
  if (nextPhase !== boss.phase) {
    boss.phase = nextPhase
    boss.aimTimer = 0.7
    boss.ringTimer = 1
    boss.spiralTimer = 0.4
    game.onBossPhase?.(boss)
  }

  if (!player || player.dead) return

  boss.aimTimer -= dt
  if (boss.aimTimer <= 0) {
    const targetAngle = angleTo(boss, player)
    const count = boss.phase === 1 ? 3 : boss.phase === 2 ? 5 : 7
    fireFan(game, boss, targetAngle, count, 0.3, 238, 14)
    boss.aimTimer = boss.phase === 1 ? 1.9 : boss.phase === 2 ? 1.55 : 1.25
  }

  boss.ringTimer -= dt
  if (boss.ringTimer <= 0) {
    const count = 10 + boss.phase * 4
    const speed = 140 + boss.phase * 22
    fireRadial(game, boss, count, speed, 14, rand(0, TAU))
    boss.ringTimer = 4.2 - boss.phase * 0.5
  }

  if (boss.phase >= 2) {
    boss.spiralTimer -= dt
    if (boss.spiralTimer <= 0) {
      const arms = boss.phase === 2 ? 2 : 4
      for (let i = 0; i < arms; i += 1) {
        const angle = boss.spiralAngle + (TAU * i) / arms
        game.spawnEnemyBullet({
          x: boss.x + Math.cos(angle) * boss.radius * 0.5,
          y: boss.y + Math.sin(angle) * boss.radius * 0.5,
          angle,
          speed: boss.phase === 2 ? 170 : 195,
          damage: 13,
          kind: boss.bulletKind,
        })
      }
      boss.spiralAngle += 0.4
      boss.spiralTimer = boss.phase === 2 ? 0.17 : 0.11
    }
  }
}

export function updateBoss(boss, dt, game) {
  if (boss.kind === 'cristion') {
    updateCristion(boss, dt, game)
  } else {
    updateMarcos(boss, dt, game)
  }
}

export function drawBoss(ctx, boss, time) {
  const color = boss.kind === 'marcos' ? MARCOS_PHASE_COLORS[boss.phase - 1] : boss.color
  const bob = Math.sin(boss.t * 2) * 3
  const sprite = getPortraitSprite(boss.kind, boss.portraitSize, color)
  const size = boss.portraitSize

  ctx.save()
  ctx.translate(boss.x, boss.y + bob)

  // Aura pulsante.
  const aura = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 0.95)
  aura.addColorStop(0, `${color}44`)
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = aura
  ctx.beginPath()
  ctx.arc(0, 0, size * 0.95, 0, TAU)
  ctx.fill()

  // Anéis giratórios.
  ctx.save()
  ctx.rotate(time * 0.55)
  ctx.strokeStyle = color
  ctx.globalAlpha = 0.55
  ctx.lineWidth = 1.5
  ctx.setLineDash([10, 14])
  ctx.beginPath()
  ctx.arc(0, 0, size * 0.62, 0, TAU)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  ctx.save()
  ctx.rotate(-time * 0.9)
  ctx.strokeStyle = color
  ctx.globalAlpha = 0.3
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(0, 0, size * 0.72, 0, Math.PI * 1.15)
  ctx.stroke()
  ctx.restore()

  if (sprite) {
    drawSprite(ctx, sprite, 0, 0)
  } else {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(0, 0, size / 2, 0, TAU)
    ctx.fill()
  }

  if (boss.flash > 0) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = clamp(boss.flash * 7, 0, 0.7)
    ctx.fillStyle = COLORS.white
    ctx.beginPath()
    ctx.arc(0, 0, size * 0.34, 0, TAU)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  ctx.restore()
}
