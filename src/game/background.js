import { rand } from './utils'

function softBlob(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, color)
  gradient.addColorStop(0.55, color.replace(/[\d.]+\)$/, '0.05)'))
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

/**
 * Fundo espacial estático (gradiente, nebulosas, planeta e vinheta).
 * É renderizado uma única vez em um canvas offscreen.
 */
export function createBackground(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  const base = ctx.createLinearGradient(0, 0, width * 0.35, height)
  base.addColorStop(0, '#03050f')
  base.addColorStop(0.45, '#070b1d')
  base.addColorStop(1, '#02030a')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, width, height)

  softBlob(ctx, width * 0.2, height * 0.22, 330, 'rgba(59, 130, 246, 0.22)')
  softBlob(ctx, width * 0.78, height * 0.35, 280, 'rgba(168, 85, 247, 0.16)')
  softBlob(ctx, width * 0.55, height * 0.95, 320, 'rgba(14, 165, 233, 0.12)')
  softBlob(ctx, width * 0.08, height * 0.85, 220, 'rgba(244, 114, 182, 0.08)')

  // Planeta distante com anel.
  const planetX = width - 120
  const planetY = 92
  const planet = ctx.createRadialGradient(planetX - 22, planetY - 26, 6, planetX, planetY, 86)
  planet.addColorStop(0, 'rgba(147, 197, 253, 0.42)')
  planet.addColorStop(0.5, 'rgba(59, 130, 246, 0.16)')
  planet.addColorStop(1, 'rgba(15, 23, 42, 0)')
  ctx.fillStyle = planet
  ctx.beginPath()
  ctx.arc(planetX, planetY, 86, 0, Math.PI * 2)
  ctx.fill()

  ctx.save()
  ctx.translate(planetX, planetY)
  ctx.rotate(-0.42)
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.18)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(0, 0, 120, 26, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  // Poeira estelar estática.
  for (let i = 0; i < 220; i += 1) {
    const x = Math.random() * width
    const y = Math.random() * height
    const size = Math.random() < 0.85 ? 1 : 1.6
    ctx.fillStyle = `rgba(226, 240, 255, ${0.12 + Math.random() * 0.5})`
    ctx.fillRect(x, y, size, size)
  }

  const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.28, width / 2, height / 2, height * 0.92)
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)')
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.6)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, width, height)

  return canvas
}

function createLayer(count, options, width, height) {
  const stars = []
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: rand(options.size[0], options.size[1]),
      speed: rand(options.speed[0], options.speed[1]),
      alpha: rand(options.alpha[0], options.alpha[1]),
      phase: rand(0, Math.PI * 2),
      twinkle: rand(1.4, 3.2),
      tint: Math.random() < 0.2 ? 'rgba(125, 211, 252,' : 'rgba(241, 245, 255,',
    })
  }
  return stars
}

export function createStars(width = 960, height = 600) {
  return [
    createLayer(70, { size: [0.6, 1.2], speed: [7, 16], alpha: [0.2, 0.45] }, width, height),
    createLayer(46, { size: [0.9, 1.7], speed: [18, 34], alpha: [0.3, 0.62] }, width, height),
    createLayer(20, { size: [1.3, 2.2], speed: [36, 58], alpha: [0.45, 0.9] }, width, height),
  ]
}

export function updateStars(layers, dt, width = 960, height = 600) {
  for (const layer of layers) {
    for (const star of layer) {
      star.y += star.speed * dt
      if (star.y > height + 4) {
        star.y = -4
        star.x = Math.random() * width
      }
    }
  }
}

export function drawStars(ctx, layers, time) {
  for (const layer of layers) {
    for (const star of layer) {
      const twinkle = 0.65 + 0.35 * Math.sin(time * star.twinkle + star.phase)
      ctx.fillStyle = `${star.tint} ${star.alpha * twinkle})`
      ctx.fillRect(star.x, star.y, star.size, star.size)
      if (star.size > 1.7) {
        ctx.fillRect(star.x - star.size, star.y + star.size * 0.4, star.size * 3, 0.7)
      }
    }
  }
}
