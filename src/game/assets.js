/**
 * Carregamento e cache dos sprites.
 * As imagens do projeto são usadas exatamente como estão em src/imgs e
 * src/imgs_projeteis. Os canvases offscreen evitam redesenhar sombras e
 * recortes circulares a cada frame.
 */
import brasiruUrl from '../imgs/brasiru.webp'
import lulaUrl from '../imgs/lula.webp'
import cristionUrl from '../imgs/cristion.jpeg'
import marcosUrl from '../imgs/marcos.jpeg'
import brasiruShotUrl from '../imgs_projeteis/brasiru_projetil.png'
import cristionShotUrl from '../imgs_projeteis/crition_projetil.png'
import marcosShotUrl from '../imgs_projeteis/marcos_projetil.png'

export const assetUrls = {
  player: brasiruUrl,
  grunt: lulaUrl,
  cristion: cristionUrl,
  marcos: marcosUrl,
  playerShot: brasiruShotUrl,
  cristionShot: cristionShotUrl,
  marcosShot: marcosShotUrl,
}

export const SPRITE_SCALE = 2

const images = {}
for (const [key, src] of Object.entries(assetUrls)) {
  const image = new Image()
  image.decoding = 'async'
  image.src = src
  images[key] = image
}

const spriteCache = new Map()

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

const isReady = (image) => Boolean(image && image.complete && image.naturalWidth > 0)

function hexToRgba(hex, alpha) {
  const value = hex.replace('#', '')
  const r = parseInt(value.slice(0, 2), 16)
  const g = parseInt(value.slice(2, 4), 16)
  const b = parseInt(value.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

/**
 * Sprite de nave/personagem com transparência + aura colorida.
 * Retorna null enquanto a imagem ainda não terminou de carregar.
 */
export function getCharacterSprite(key, size, glowColor = '#5ee7ff') {
  const image = images[key]
  if (!isReady(image)) return null

  const cacheKey = `character:${key}:${size}:${glowColor}`
  if (spriteCache.has(cacheKey)) return spriteCache.get(cacheKey)

  const padding = 18
  const displaySize = size + padding * 2
  const canvas = makeCanvas(displaySize * SPRITE_SCALE, displaySize * SPRITE_SCALE)
  const ctx = canvas.getContext('2d')
  ctx.scale(SPRITE_SCALE, SPRITE_SCALE)
  const center = displaySize / 2

  const aura = ctx.createRadialGradient(center, center, size * 0.1, center, center, displaySize * 0.5)
  aura.addColorStop(0, hexToRgba(glowColor, 0.3))
  aura.addColorStop(0.55, hexToRgba(glowColor, 0.09))
  aura.addColorStop(1, hexToRgba(glowColor, 0))
  ctx.fillStyle = aura
  ctx.fillRect(0, 0, displaySize, displaySize)

  ctx.save()
  ctx.shadowColor = glowColor
  ctx.shadowBlur = 16
  ctx.drawImage(image, padding, padding, size, size)
  ctx.restore()

  ctx.drawImage(image, padding, padding, size, size)

  const sprite = { canvas, width: displaySize, height: displaySize, contentSize: size }
  spriteCache.set(cacheKey, sprite)
  return sprite
}

/**
 * Retrato circular (para os chefes, cujas artes são fotos retangulares).
 */
export function getPortraitSprite(key, size, ringColor, focusY = 0.1) {
  const image = images[key]
  if (!isReady(image)) return null

  const cacheKey = `portrait:${key}:${size}:${ringColor}:${focusY}`
  if (spriteCache.has(cacheKey)) return spriteCache.get(cacheKey)

  const padding = 22
  const displaySize = size + padding * 2
  const canvas = makeCanvas(displaySize * SPRITE_SCALE, displaySize * SPRITE_SCALE)
  const ctx = canvas.getContext('2d')
  ctx.scale(SPRITE_SCALE, SPRITE_SCALE)
  const center = displaySize / 2
  const radius = size / 2

  const aura = ctx.createRadialGradient(center, center, radius * 0.55, center, center, radius + padding)
  aura.addColorStop(0, hexToRgba(ringColor, 0.35))
  aura.addColorStop(1, hexToRgba(ringColor, 0))
  ctx.fillStyle = aura
  ctx.fillRect(0, 0, displaySize, displaySize)

  ctx.save()
  ctx.beginPath()
  ctx.arc(center, center, radius, 0, Math.PI * 2)
  ctx.fillStyle = '#080b18'
  ctx.fill()
  ctx.clip()

  const naturalWidth = image.naturalWidth
  const naturalHeight = image.naturalHeight
  const sourceSize = Math.min(naturalWidth, naturalHeight)
  const sx = (naturalWidth - sourceSize) / 2
  const sy = (naturalHeight - sourceSize) * focusY
  ctx.drawImage(image, sx, sy, sourceSize, sourceSize, center - radius, center - radius, size, size)

  const shade = ctx.createLinearGradient(center, center - radius, center, center + radius)
  shade.addColorStop(0, 'rgba(5, 8, 20, 0)')
  shade.addColorStop(0.62, 'rgba(5, 8, 20, 0)')
  shade.addColorStop(1, 'rgba(5, 8, 20, 0.72)')
  ctx.fillStyle = shade
  ctx.fillRect(center - radius, center - radius, size, size)
  ctx.restore()

  ctx.beginPath()
  ctx.arc(center, center, radius - 1.5, 0, Math.PI * 2)
  ctx.strokeStyle = ringColor
  ctx.lineWidth = 3
  ctx.shadowColor = ringColor
  ctx.shadowBlur = 14
  ctx.stroke()
  ctx.shadowBlur = 0

  ctx.beginPath()
  ctx.arc(center, center, radius - 7, 0, Math.PI * 2)
  ctx.strokeStyle = hexToRgba('#ffffff', 0.22)
  ctx.lineWidth = 1
  ctx.stroke()

  const sprite = { canvas, width: displaySize, height: displaySize, contentSize: size }
  spriteCache.set(cacheKey, sprite)
  return sprite
}

/**
 * Projétil com brilho pré-renderizado. O canvas final embute padding para o
 * glow, então deve ser desenhado centralizado através de drawSprite().
 */
export function getProjectileSprite(key, width, height, glowColor) {
  const image = images[key]
  if (!isReady(image)) return null

  const cacheKey = `projectile:${key}:${width}:${height}:${glowColor}`
  if (spriteCache.has(cacheKey)) return spriteCache.get(cacheKey)

  const padding = Math.max(width, height) * 0.55 + 6
  const displayWidth = width + padding * 2
  const displayHeight = height + padding * 2
  const canvas = makeCanvas(displayWidth * SPRITE_SCALE, displayHeight * SPRITE_SCALE)
  const ctx = canvas.getContext('2d')
  ctx.scale(SPRITE_SCALE, SPRITE_SCALE)

  const ratio = Math.min(width / image.naturalWidth, height / image.naturalHeight)
  const drawWidth = image.naturalWidth * ratio
  const drawHeight = image.naturalHeight * ratio
  const x = padding + (width - drawWidth) / 2
  const y = padding + (height - drawHeight) / 2

  ctx.save()
  ctx.shadowColor = glowColor
  ctx.shadowBlur = 18
  ctx.globalAlpha = 0.9
  ctx.drawImage(image, x, y, drawWidth, drawHeight)
  ctx.drawImage(image, x, y, drawWidth, drawHeight)
  ctx.restore()

  ctx.drawImage(image, x, y, drawWidth, drawHeight)

  const sprite = { canvas, width: displayWidth, height: displayHeight, contentSize: Math.max(width, height) }
  spriteCache.set(cacheKey, sprite)
  return sprite
}

/** Desenha um sprite centralizado, opcionalmente rotacionado. */
export function drawSprite(ctx, sprite, x, y, rotation = 0, alpha = 1) {
  if (!sprite) return false
  ctx.save()
  ctx.translate(x, y)
  if (rotation) ctx.rotate(rotation)
  ctx.globalAlpha = alpha
  ctx.drawImage(sprite.canvas, -sprite.width / 2, -sprite.height / 2, sprite.width, sprite.height)
  ctx.restore()
  return true
}
