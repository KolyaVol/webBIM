import type { Vec2, WallObject } from '@/types/bim'
import { projectPointOnWall } from '@/tools/snap'

export type WallSnapResult = {
  wall: WallObject
  offset: number
  projected: Vec2
  distance: number
}

export function findNearestWallSnap(
  point: Vec2,
  walls: WallObject[],
  getEndpoints: (wall: WallObject) => { start: Vec2; end: Vec2 },
  maxDistance = 1,
): WallSnapResult | null {
  let best: WallSnapResult | null = null

  for (const wall of walls) {
    const { start, end } = getEndpoints(wall)
    const { distance, offset, projected } = projectPointOnWall(point, start, end)
    if (distance < maxDistance && (!best || distance < best.distance)) {
      best = { wall, offset, projected, distance }
    }
  }

  return best
}
