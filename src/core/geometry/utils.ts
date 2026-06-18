import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Vec2 } from '@/types/bim'

export function vec2ToVec3(v: Vec2, y = 0): THREE.Vector3 {
  return new THREE.Vector3(v.x, y, v.z)
}

export function wallLength(start: Vec2, end: Vec2): number {
  const dx = end.x - start.x
  const dz = end.z - start.z
  return Math.sqrt(dx * dx + dz * dz)
}

export function wallDirection(start: Vec2, end: Vec2): THREE.Vector3 {
  const len = wallLength(start, end)
  if (len < 1e-6) return new THREE.Vector3(1, 0, 0)
  return new THREE.Vector3((end.x - start.x) / len, 0, (end.z - start.z) / len)
}

export function createBoxGeometry(
  width: number,
  height: number,
  depth: number,
): THREE.BoxGeometry {
  return new THREE.BoxGeometry(width, height, depth)
}

export function mergeBufferGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = geometries.map((g) => {
    const clone = g.clone()
    if (!clone.index) return clone
    const geo = clone.toNonIndexed()
    clone.dispose()
    return geo
  })
  const merged = mergeGeometries(nonIndexed) ?? new THREE.BufferGeometry()
  nonIndexed.forEach((g) => g.dispose())
  return merged
}

export function disposeGeometry(geo: THREE.BufferGeometry): void {
  geo.dispose()
}
