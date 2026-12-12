import { COLORS, GAME_HEIGHT, GAME_WIDTH } from './config'
import { drawSprite, getProjectileSprite } from './assets'
import { TAU } from './utils'

const PLAYER_BULLET_SPRITE = { key: 'playerShot', width: 17, height: 17, color: COLORS.cyan }
const ENEMY_BULLET_SPRITES = {
  cristionShot: { key: 'cristionShot', width: 15, height: 25, color: COLORS.violet, radius: 7 },
  marcosShot: { key: 'marcosShot', width: 22, height: 22, color: COLORS.red, radius: 8 },
}

export function spawnPlayerBullet({ x, y, angle, speed, damage }) {
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: 5,
    damage,
    life: 1.8,
  }
}

export function spawnEnemyBullet(list, { x, y, angle, speed, damage, kind }) {
  const config = ENEMY_BULLET_SPRITES[kind] ?? ENEMY_BULLET_SPRITES.cristionShot
  list.push({
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: config.radius,
    damage,
    kind,
    life: 6,
  })
}

export function updateProjectiles(list, dt) {
  for (const projectile of list) {
    projectile.x += projectile.vx * dt
    projectile.y += projectile.vy * dt
    projectile.life -= dt
  }
}

export function pruneProjectiles(list) {
  const margin = 60
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const projectile = list[i]
    if (
      projectile.life <= 0 ||
      projectile.x < -margin ||
      projectile.x > GAME_WIDTH + margin ||
      projectile.y < -margin ||
      projectile.y > GAME_HEIGHT + margin
    ) {
      list.splice(i, 1)
    }
  }
}

function drawTrail(ctx, projectile, color) {
  const angle = Math.atan2(projectile.vy, projectile.vx)
  const length = 16
  const x = projectile.x - Math.cos(angle) * length
  const y = projectile.y - Math.sin(angle) * length
  const gradient = ctx.createLinearGradient(x, y, projectile.x, projectile.y)
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)')
  gradient.addColorStop(1, color)
  ctx.strokeStyle = gradient
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(projectile.x, projectile.y)
  ctx.stroke()
}

export function drawPlayerBullets(ctx, bullets, time) {
  const sprite = getProjectileSprite(
    PLAYER_BULLET_SPRITE.key,
    PLAYER_BULLET_SPRITE.width,
    PLAYER_BULLET_SPRITE.height,
    PLAYER_BULLET_SPRITE.color,
  )

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (const bullet of bullets) {
    drawTrail(ctx, bullet, 'rgba(94, 231, 255, 0.55)')
    const rotation = Math.atan2(bullet.vy, bullet.vx) + Math.PI / 2
    if (sprite) {
      drawSprite(ctx, sprite, bullet.x, bullet.y, rotation)
    } else {
      ctx.fillStyle = COLORS.cyan
      ctx.beginPath()
      ctx.arc(bullet.x, bullet.y, 4, 0, TAU)
      ctx.fill()
    }
    // Núcleo pulsante para leitura rápida em tela.
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(time * 30)
    ctx.fillStyle = COLORS.white
    ctx.beginPath()
    ctx.arc(bullet.x, bullet.y, 2, 0, TAU)
    ctx.fill()
    ctx.globalAlpha = 1
  }
  ctx.restore()
}

export function drawEnemyBullets(ctx, bullets) {
  const sprites = {}

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (const bullet of bullets) {
    const config = ENEMY_BULLET_SPRITES[bullet.kind] ?? ENEMY_BULLET_SPRITES.cristionShot
    if (!sprites[bullet.kind]) {
      sprites[bullet.kind] = getProjectileSprite(config.key, config.width, config.height, config.color)
    }
    const sprite = sprites[bullet.kind]
    drawTrail(ctx, bullet, config.color === COLORS.violet ? 'rgba(168, 85, 247, 0.4)' : 'rgba(255, 77, 109, 0.42)')
    const rotation = Math.atan2(bullet.vy, bullet.vx) + Math.PI / 2
    if (sprite) {
      drawSprite(ctx, sprite, bullet.x, bullet.y, rotation)
    } else {
      ctx.fillStyle = config.color
      ctx.beginPath()
      ctx.arc(bullet.x, bullet.y, bullet.radius, 0, TAU)
      ctx.fill()
    }
  }
  ctx.restore()
}
