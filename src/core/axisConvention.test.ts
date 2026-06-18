import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { applyBimRotation, migrateLegacyRotationAxes } from './axisConvention'

describe('applyBimRotation', () => {
  it('maps Z rotation to the vertical axis', () => {
    const anchor = new THREE.Vector3(2, 1.5, 0)
    const point = new THREE.Vector3(4, 0, 0)
    const rotated = applyBimRotation(point, anchor, { x: 0, y: 0, z: 90 })
    expect(rotated.x).toBeCloseTo(2)
    expect(rotated.z).toBeCloseTo(-2)
  })

  it('maps Y rotation around the floor depth axis', () => {
    const anchor = new THREE.Vector3(2, 1.5, 0)
    const point = new THREE.Vector3(3, 1.5, 0.25)
    const rotatedY = applyBimRotation(point, anchor, { x: 0, y: 45, z: 0 })
    const rotatedX = applyBimRotation(point, anchor, { x: 45, y: 0, z: 0 })
    expect(rotatedY.y).not.toBeCloseTo(rotatedX.y)
    expect(rotatedY.z).not.toBeCloseTo(rotatedX.z)
  })
})

describe('migrateLegacyRotationAxes', () => {
  it('moves heading stored in Y into Z', () => {
    expect(migrateLegacyRotationAxes({ x: 0, y: 45, z: 0 })).toEqual({ x: 0, y: 0, z: 45 })
  })
})
