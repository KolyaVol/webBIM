import * as THREE from 'three'
import type { OpeningParams, Vec2 } from '@/types/bim'
import {
  createBoxGeometry,
  mergeBufferGeometries,
  vec2ToVec3,
  wallDirection,
  wallLength,
} from './utils'

type OpeningSlice = OpeningParams & { id: string }

function buildWallSegment(
  start: Vec2,
  end: Vec2,
  segStart: number,
  segEnd: number,
  yBottom: number,
  yTop: number,
  thickness: number,
): THREE.BufferGeometry | null {
  if (segEnd <= segStart || yTop <= yBottom) return null
  const segLen = segEnd - segStart
  if (segLen < 1e-4) return null

  const dir = wallDirection(start, end)
  const perp = new THREE.Vector3(-dir.z, 0, dir.x)
  const origin = vec2ToVec3(start).add(dir.clone().multiplyScalar(segStart))
  const center = origin
    .clone()
    .add(dir.clone().multiplyScalar(segLen / 2))
    .add(new THREE.Vector3(0, (yBottom + yTop) / 2, 0))

  const geo = createBoxGeometry(segLen, yTop - yBottom, thickness)
  const matrix = new THREE.Matrix4()
  const basis = new THREE.Matrix4().makeBasis(dir, new THREE.Vector3(0, 1, 0), perp)
  matrix.copy(basis).setPosition(center)
  geo.applyMatrix4(matrix)
  return geo
}

export function generateWallGeometry(
  start: Vec2,
  end: Vec2,
  height: number,
  thickness: number,
  openings: OpeningSlice[] = [],
): THREE.BufferGeometry {
  const len = wallLength(start, end)
  if (len < 1e-4) return new THREE.BufferGeometry()

  const sorted = [...openings].sort((a, b) => a.offset - b.offset)
  const parts: THREE.BufferGeometry[] = []

  let cursor = 0
  for (const opening of sorted) {
    const oStart = opening.offset - opening.width / 2
    const oEnd = opening.offset + opening.width / 2
    const clampedStart = Math.max(0, oStart)
    const clampedEnd = Math.min(len, oEnd)

    if (clampedStart > cursor) {
      const g = buildWallSegment(start, end, cursor, clampedStart, 0, height, thickness)
      if (g) parts.push(g)
    }

    if (clampedStart < clampedEnd) {
      const sillBottom = opening.sillHeight
      const sillTop = opening.sillHeight + opening.height
      if (sillBottom > 0) {
        const g = buildWallSegment(start, end, clampedStart, clampedEnd, 0, sillBottom, thickness)
        if (g) parts.push(g)
      }
      if (sillTop < height) {
        const g = buildWallSegment(start, end, clampedStart, clampedEnd, sillTop, height, thickness)
        if (g) parts.push(g)
      }
    }

    cursor = Math.max(cursor, clampedEnd)
  }

  if (cursor < len) {
    const g = buildWallSegment(start, end, cursor, len, 0, height, thickness)
    if (g) parts.push(g)
  }

  if (parts.length === 0) {
    const g = buildWallSegment(start, end, 0, len, 0, height, thickness)
    if (g) parts.push(g)
  }

  return mergeBufferGeometries(parts)
}
