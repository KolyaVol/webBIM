import * as THREE from 'three'
import type { NetworkParams } from '@/types/bim'
import { wallLength } from '@/core/geometry/utils'

export function generateNetworkGeometry(params: NetworkParams): THREE.BufferGeometry {
  const length = wallLength(params.start, params.end)
  if (length < 1e-6) return new THREE.BufferGeometry()

  const radius = Math.max(params.diameter / 2, 0.001)
  const geometry = new THREE.CylinderGeometry(radius, radius, length, 12)

  const dx = params.end.x - params.start.x
  const dz = params.end.z - params.start.z
  const dir = new THREE.Vector3(dx, 0, dz).normalize()
  const perp = new THREE.Vector3(-dir.z, 0, dir.x)
  const third = new THREE.Vector3().crossVectors(perp, dir)

  const midX = (params.start.x + params.end.x) / 2
  const midZ = (params.start.z + params.end.z) / 2

  const matrix = new THREE.Matrix4()
  matrix.makeBasis(perp, dir, third)
  matrix.setPosition(midX, params.elevation, midZ)
  geometry.applyMatrix4(matrix)

  return geometry
}

export function networkSegmentLength(params: NetworkParams): number {
  return wallLength(params.start, params.end)
}

export function networkVolume(params: NetworkParams): number {
  const length = networkSegmentLength(params)
  const radius = params.diameter / 2
  return Math.PI * radius * radius * length
}
