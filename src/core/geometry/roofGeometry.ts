import * as THREE from 'three'
import type { Vec3 } from '@/types/bim'
import { mergeBufferGeometries } from './utils'

function toVector3(c: Vec3): THREE.Vector3 {
  return new THREE.Vector3(c.x, c.y, c.z)
}

function extrudeQuad(top: THREE.Vector3[], thickness: number): THREE.BufferGeometry {
  const v0 = top[0]
  const v1 = top[1]
  const v2 = top[2]
  const ab = new THREE.Vector3().subVectors(v1, v0)
  const ac = new THREE.Vector3().subVectors(v2, v0)
  const normal = new THREE.Vector3().crossVectors(ab, ac).normalize()
  const inward = normal.y < 0 ? normal.clone().negate() : normal
  const offset = inward.multiplyScalar(-thickness)
  const bottom = top.map((v) => v.clone().add(offset))

  const parts: THREE.BufferGeometry[] = []

  const addQuad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => {
    const geo = new THREE.BufferGeometry()
    const verts = new Float32Array([
      a.x, a.y, a.z,
      b.x, b.y, b.z,
      c.x, c.y, c.z,
      a.x, a.y, a.z,
      c.x, c.y, c.z,
      d.x, d.y, d.z,
    ])
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3))
    geo.computeVertexNormals()
    parts.push(geo)
  }

  addQuad(top[0], top[1], top[2], top[3])
  addQuad(bottom[0], bottom[3], bottom[2], bottom[1])

  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    addQuad(top[i], top[j], bottom[j], bottom[i])
  }

  return mergeBufferGeometries(parts)
}

export function generateRoofGeometry(
  corners: [Vec3, Vec3, Vec3, Vec3],
  thickness: number,
): THREE.BufferGeometry {
  const top = corners.map(toVector3)
  return extrudeQuad(top, thickness)
}
