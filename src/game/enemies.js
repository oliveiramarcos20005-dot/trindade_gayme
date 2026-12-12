import { COLORS, GAME_WIDTH } from './config'
import { drawSprite, getCharacterSprite } from './assets'
import { angleTo, clamp, rand, TAU } from './utils'

/**
 * Cria um inimigo comum. Inimigos comuns NÃO possuem projéteis:
 * o dano deles é exclusivamente por contato.
 */
export function createEnemy(config, player) {
  const fromSide = Boolean(config.side) && Math.random() < 0.6
  let x
  let y

  if (fromSide) {
    const fromLeft = Math.random() < 0.5
    x = fromLeft ? -36 : GAME_WIDTH + 36
    y = rand(130, 330)
  } else {
    x = rand(72, GAME_WIDTH - 72)
    y = -42
  }

  const initialAngle = player && !player.dead ? angleTo({ x, y }, player) : Math.PI / 2
  const speed = config.speed

  return {
    kind: 'grunt',
    elite: Boolean(config.elite),
    x,
    y,
    hp: config.hp,
    maxHp: config.hp,
    radius: config.radius,
    speed,
    damage: config.damage,
    score: config.score,
    vx: Math.cos(initialAngle) * speed * 0.8,
    vy: Math.sin(initialAngle) * speed * 0.8,
    phase: rand(0, TAU),
    t: rand(0, 2),
    hitFlash: 0,
  }
}

export function updateEnemies(enemies, dt, player) {
  for (const enemy of enemies) {
    enemy.t += dt
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt)

    const targetAngle =
      player && !player.dead
        ? angleTo(enemy, player) + Math.sin(enemy.t * 2.4 + enemy.phase) * 0.42
        : Math.PI / 2

    const desiredVx = Math.cos(targetAngle) * enemy.speed
    const desiredVy = Math.sin(targetAngle) * enemy.speed
    const steering = Math.min(1, dt * 3.4)

    enemy.vx += (desiredVx - enemy.vx) * steering
    enemy.vy += (desiredVy - enemy.vy) * steering
    enemy.x += enemy.vx * dt
    enemy.y += enemy.vy * dt
    enemy.x = clamp(enemy.x, -60, GAME_WIDTH + 60)
  }
}

export function drawEnemy(ctx, enemy) {
  const size = enemy.elite ? 56 : 48
  const glow = enemy.elite ? COLORS.orange : COLORS.red
  const sprite = getCharacterSprite('grunt', size, glow)
  const sway = Math.sin(enemy.t * 2.6 + enemy.phase) * 0.09

  ctx.save()
  ctx.translate(enemy.x, enemy.y)

  if (enemy.elite) {
    ctx.save()
    ctx.rotate(enemy.t * 1.2)
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.65)'
    ctx.lineWidth = 1.4
    ctx.setLineDash([5, 6])
    ctx.beginPath()
    ctx.arc(0, 0, 34, 0, TAU)
    ctx.stroke()
    ctx.restore()
  }

  if (sprite) {
    drawSprite(ctx, sprite, 0, 0, sway)
  } else {
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(0, 0, enemy.radius, 0, TAU)
    ctx.fill()
  }

  if (enemy.hitFlash > 0) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = enemy.hitFlash * 8
    ctx.fillStyle = COLORS.white
    ctx.beginPath()
    ctx.arc(0, 0, enemy.radius * 0.7, 0, TAU)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  ctx.restore()

  if (enemy.hp < enemy.maxHp) {
    const width = 34
    const ratio = Math.max(0, enemy.hp / enemy.maxHp)
    ctx.fillStyle = 'rgba(2, 6, 23, 0.8)'
    ctx.fillRect(enemy.x - width / 2, enemy.y - size / 2 - 12, width, 4)
    ctx.fillStyle = enemy.elite ? COLORS.orange : COLORS.red
    ctx.fillRect(enemy.x - width / 2, enemy.y - size / 2 - 12, width * ratio, 4)
  }
}
