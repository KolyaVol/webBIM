import * as THREE from 'three'
import type { Vec2 } from '@/types/bim'
import { snapPoint } from '@/tools/snap'

export function raycastGroundPoint(
  gl: THREE.WebGLRenderer,
  camera: THREE.Camera,
  clientX: number,
  clientY: number,
): Vec2 | null {
  const rect = gl.domElement.getBoundingClientRect()
  const x = ((clientX - rect.left) / rect.width) * 2 - 1
  const y = -((clientY - rect.top) / rect.height) * 2 + 1

  const raycaster = new THREE.Raycaster()
  raycaster.setFromCamera(new THREE.Vector2(x, y), camera)
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const hit = new THREE.Vector3()
  if (!raycaster.ray.intersectPlane(plane, hit)) return null
  return { x: hit.x, z: hit.z }
}

export function snapGroundPoint(
  gl: THREE.WebGLRenderer,
  camera: THREE.Camera,
  clientX: number,
  clientY: number,
  gridSize: number,
  snapToGrid: boolean,
): Vec2 | null {
  const point = raycastGroundPoint(gl, camera, clientX, clientY)
  if (!point) return null
  return snapToGrid ? snapPoint(point, gridSize) : point
}
