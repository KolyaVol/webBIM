import * as THREE from 'three'
import type { ObjectFamily } from '@/types/family'
import { evaluateExpr, resolveParamValues } from '@/types/family'
import { mergeBufferGeometries } from './utils'

export function generateFamilyGeometry(
  family: ObjectFamily,
  overrides: Record<string, number> = {},
): THREE.BufferGeometry {
  const values = resolveParamValues(family, overrides)
  const parts: THREE.BufferGeometry[] = []

  for (const primitive of family.primitives) {
    const sx = Math.max(0, evaluateExpr(primitive.size.x, values))
    const sy = Math.max(0, evaluateExpr(primitive.size.y, values))
    const sz = Math.max(0, evaluateExpr(primitive.size.z, values))
    if (sx < 1e-6 || sy < 1e-6 || sz < 1e-6) continue

    const geo =
      primitive.shape === 'cylinder'
        ? new THREE.CylinderGeometry(sx / 2, sz / 2, sy, 24)
        : new THREE.BoxGeometry(sx, sy, sz)

    const px = evaluateExpr(primitive.position.x, values)
    const py = evaluateExpr(primitive.position.y, values)
    const pz = evaluateExpr(primitive.position.z, values)
    geo.translate(px, py, pz)
    parts.push(geo)
  }

  if (parts.length === 0) return new THREE.BufferGeometry()
  return mergeBufferGeometries(parts)
}
