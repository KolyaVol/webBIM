import * as THREE from 'three'
import type { EulerRotation } from '@/types/bim'

const THREE_X = new THREE.Vector3(1, 0, 0)
const THREE_Y = new THREE.Vector3(0, 1, 0)
const THREE_Z = new THREE.Vector3(0, 0, 1)

function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function applyBimRotation(
  point: THREE.Vector3,
  anchor: THREE.Vector3,
  rotation: EulerRotation,
): THREE.Vector3 {
  const v = point.clone().sub(anchor)
  if (rotation.y) v.applyAxisAngle(THREE_Z, degreesToRadians(rotation.y))
  if (rotation.x) v.applyAxisAngle(THREE_X, degreesToRadians(rotation.x))
  if (rotation.z) v.applyAxisAngle(THREE_Y, degreesToRadians(rotation.z))
  return v.add(anchor)
}

export function migrateLegacyRotationAxes(rotation: EulerRotation): EulerRotation {
  const { x, y, z } = rotation
  if (x !== 0 || z !== 0 || y === 0) return rotation
  return { x: 0, y: 0, z: y }
}
