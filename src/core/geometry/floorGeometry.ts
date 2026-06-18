import * as THREE from 'three'
import type { Vec2 } from '@/types/bim'

export function generateFloorGeometry(outline: Vec2[], thickness: number): THREE.BufferGeometry {
  if (outline.length < 3) return new THREE.BufferGeometry()

  const shape = new THREE.Shape()
  shape.moveTo(outline[0].x, outline[0].z)
  for (let i = 1; i < outline.length; i++) {
    shape.lineTo(outline[i].x, outline[i].z)
  }
  shape.closePath()

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
  })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, -thickness, 0)
  return geo
}
