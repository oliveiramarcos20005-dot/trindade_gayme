import { rand, TAU } from './utils'

/**
 * Sistema leve de partículas: faíscas, explosões e anéis de choque.
 * Tudo é desenhado em canvas com blend "lighter" para dar brilho neon.
 */
export class ParticleSystem {
  constructor() {
    this.particles = []
    this.rings = []
  }

  spawnBurst(x, y, options = {}) {
    const {
      count = 12,
      colors = ['#5ee7ff', '#f8fafc'],
      speed = [50, 240],
      life = [0.25, 0.7],
      size = [1.2, 3.2],
      gravity = 0,
      spread = TAU,
      direction = 0,
    } = options

    for (let i = 0; i < count; i += 1) {
      const angle = direction + rand(-spread / 2, spread / 2)
      const velocity = rand(speed[0], speed[1])
      const maxLife = rand(life[0], life[1])
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        life: maxLife,
        maxLife,
        size: rand(size[0], size[1]),
        color: colors[Math.floor(Math.random() * colors.length)],
        gravity,
        drag: 0.92,
      })
    }
  }

  spawnTrail(x, y, color = '#5ee7ff') {
    this.particles.push({
      x: x + rand(-3, 3),
      y,
      vx: rand(-14, 14),
      vy: rand(30, 80),
      life: rand(0.18, 0.35),
      maxLife: 0.35,
      size: rand(1, 2.6),
      color,
      gravity: 0,
      drag: 0.9,
    })
  }

  ring(x, y, options = {}) {
    const {
      color = '#5ee7ff',
      startRadius = 6,
      endRadius = 60,
      life = 0.45,
      width = 3,
    } = options
    this.rings.push({ x, y, radius: startRadius, startRadius, endRadius, life, maxLife: life, color, width })
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const particle = this.particles[i]
      particle.life -= dt
      if (particle.life <= 0) {
        this.particles.splice(i, 1)
        continue
      }
      const damping = Math.pow(particle.drag, dt * 60)
      particle.vx *= damping
      particle.vy = particle.vy * damping + particle.gravity * dt
      particle.x += particle.vx * dt
      particle.y += particle.vy * dt
    }

    for (let i = this.rings.length - 1; i >= 0; i -= 1) {
      const ring = this.rings[i]
      ring.life -= dt
      if (ring.life <= 0) {
        this.rings.splice(i, 1)
        continue
      }
      const progress = 1 - ring.life / ring.maxLife
      ring.radius = ring.startRadius + (ring.endRadius - ring.startRadius) * progress
    }
  }

  draw(ctx) {
    if (!this.particles.length && !this.rings.length) return

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'

    for (const particle of this.particles) {
      const alpha = Math.max(0, particle.life / particle.maxLife)
      ctx.globalAlpha = alpha
      ctx.fillStyle = particle.color
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size * (0.5 + alpha * 0.7), 0, TAU)
      ctx.fill()
    }

    for (const ring of this.rings) {
      const alpha = Math.max(0, ring.life / ring.maxLife)
      ctx.globalAlpha = alpha * 0.85
      ctx.strokeStyle = ring.color
      ctx.lineWidth = ring.width * alpha + 0.5
      ctx.beginPath()
      ctx.arc(ring.x, ring.y, ring.radius, 0, TAU)
      ctx.stroke()
    }

    ctx.restore()
  }
}
