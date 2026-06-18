import type { Vec2 } from '@/types/bim'

export function snapValue(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize
}

export function snapPoint(point: Vec2, gridSize: number): Vec2 {
  return {
    x: snapValue(point.x, gridSize),
    z: snapValue(point.z, gridSize),
  }
}

export function projectPointOnWall(
  point: Vec2,
  start: Vec2,
  end: Vec2,
): { offset: number; distance: number; projected: Vec2 } {
  const dx = end.x - start.x
  const dz = end.z - start.z
  const lenSq = dx * dx + dz * dz
  if (lenSq < 1e-6) {
    return { offset: 0, distance: Infinity, projected: start }
  }
  const t = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.z - start.z) * dz) / lenSq))
  const projected = { x: start.x + t * dx, z: start.z + t * dz }
  const dist = Math.hypot(point.x - projected.x, point.z - projected.z)
  const len = Math.sqrt(lenSq)
  return { offset: t * len, distance: dist, projected }
}
