import { COLORS, GAME_WIDTH, PLAY_BOUNDS, PLAYER } from './config'
import { drawSprite, getCharacterSprite } from './assets'
import { clamp, lerp, TAU } from './utils'

const MUZZLE_PATTERNS = {
  1: [{ dx: 0, spread: 0 }],
  2: [
    { dx: -11, spread: 0 },
    { dx: 11, spread: 0 },
  ],
  3: [
    { dx: 0, spread: 0 },
    { dx: -14, spread: -0.1 },
    { dx: 14, spread: 0.1 },
  ],
}

export function createPlayer() {
  return {
    x: GAME_WIDTH / 2,
    y: PLAY_BOUNDS.bottom - 52,
    radius: PLAYER.radius,
    hp: PLAYER.maxHp,
    maxHp: PLAYER.maxHp,
    speed: PLAYER.speed,
    weaponLevel: 1,
    fireTimer: 0,
    invulnerable: 0,
    dead: false,
    tilt: 0,
    trailTimer: 0,
    hitPulse: 0,
  }
}

export function updatePlayer(player, dt, input, bounds) {
  if (player.dead) return

  const movement = input.getMoveVector()
  player.x = clamp(player.x + movement.x * player.speed * dt, bounds.left, bounds.right)
  player.y = clamp(player.y + movement.y * player.speed * dt, bounds.top, bounds.bottom)

  player.tilt = lerp(player.tilt, movement.x * 0.2, 1 - Math.pow(0.0001, dt))
  player.fireTimer = Math.max(0, player.fireTimer - dt)
  player.invulnerable = Math.max(0, player.invulnerable - dt)
  player.hitPulse = Math.max(0, player.hitPulse - dt * 3)
}

/**
 * Dispara o padrão de tiro correspondente ao nível da arma.
 * Retorna true quando um disparo realmente aconteceu.
 */
export function tryFirePlayer(player, spawnBullet, spawnMuzzleFlash) {
  if (player.dead || player.fireTimer > 0) return false

  player.fireTimer = PLAYER.fireInterval
  const pattern = MUZZLE_PATTERNS[player.weaponLevel] ?? MUZZLE_PATTERNS[1]

  for (const shot of pattern) {
    spawnBullet({
      x: player.x + shot.dx,
      y: player.y - 26,
      angle: -Math.PI / 2 + shot.spread,
      speed: PLAYER.bulletSpeed,
      damage: PLAYER.bulletDamage,
    })
  }

  spawnMuzzleFlash(player.x, player.y - 32)
  return true
}

export function drawPlayer(ctx, player, time) {
  if (player.dead) return

  const size = PLAYER.displaySize
  const sprite = getCharacterSprite('player', size, COLORS.cyan)
  const blink = player.invulnerable > 0 ? 0.45 + 0.35 * Math.sin(time * 34) : 1
  const bob = Math.sin(time * 3) * 1.5

  ctx.save()
  ctx.translate(player.x, player.y + bob)

  // Chama do motor.
  const flameLength = 22 + Math.sin(time * 42) * 6
  const flame = ctx.createLinearGradient(0, 24, 0, 24 + flameLength)
  flame.addColorStop(0, 'rgba(94, 231, 255, 0.85)')
  flame.addColorStop(0.45, 'rgba(59, 130, 246, 0.5)')
  flame.addColorStop(1, 'rgba(59, 130, 246, 0)')
  ctx.fillStyle = flame
  ctx.beginPath()
  ctx.moveTo(-9, 24)
  ctx.quadraticCurveTo(0, 24 + flameLength, 9, 24)
  ctx.closePath()
  ctx.fill()

  if (sprite) {
    ctx.rotate(player.tilt)
    drawSprite(ctx, sprite, 0, 0, 0, blink)
  } else {
    // Fallback enquanto a imagem carrega.
    ctx.fillStyle = COLORS.cyan
    ctx.beginPath()
    ctx.moveTo(0, -26)
    ctx.lineTo(20, 20)
    ctx.lineTo(0, 10)
    ctx.lineTo(-20, 20)
    ctx.closePath()
    ctx.fill()
  }

  if (player.invulnerable > 0) {
    ctx.globalAlpha = 0.55 + 0.3 * Math.sin(time * 24)
    ctx.strokeStyle = COLORS.cyan
    ctx.lineWidth = 1.8
    ctx.setLineDash([6, 5])
    ctx.beginPath()
    ctx.arc(0, 0, 33, time * 2, time * 2 + TAU)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
  }

  ctx.restore()
}
