export const TAU = Math.PI * 2

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export const lerp = (a, b, t) => a + (b - a) * t

export const rand = (min, max) => min + Math.random() * (max - min)

export const randInt = (min, max) => Math.floor(rand(min, max + 1))

export const pick = (list) => list[Math.floor(Math.random() * list.length)]

export const angleTo = (from, to) => Math.atan2(to.y - from.y, to.x - from.x)

export function circleHit(a, b, radiusA, radiusB) {
  const dx = a.x - b.x
  const dy = a.y - b.y
  const reach = radiusA + radiusB
  return dx * dx + dy * dy <= reach * reach
}

export const formatScore = (value) => Math.max(0, Math.floor(value)).toLocaleString('pt-BR')

/**
 * Gera uma direção normalizada ou (0,0) caso o vetor seja nulo.
 */
export function normalize(x, y) {
  const length = Math.hypot(x, y)
  if (length < 0.0001) return { x: 0, y: 0 }
  return { x: x / length, y: y / length }
}
