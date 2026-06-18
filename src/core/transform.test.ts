import { describe, expect, it } from 'vitest'
import { createFloor, createWall } from '@/core/objectFactory'
import { canonicalizeWallFromWorld } from '@/core/geometryCanonicalize'
import {
  anchorKey,
  getEffectiveRotation,
  getObjectPivotXZ,
  getSelectionPivotXZ,
  getTransformedWallEndpointsXZ,
  localPointToWorld,
  migrateWallToGlobalFrame,
  resolveAnchorPoint3D,
  transformPoint3D,
  withPreservedAnchorChange,
} from '@/core/transform'

describe('canonicalizeWallFromWorld', () => {
  it('captures diagonal orientation in rotationZ', () => {
    const result = canonicalizeWallFromWorld({ x: 0, z: 0 }, { x: 4, z: 4 })
    expect(result.rotationZ).toBeCloseTo(-45)
    expect(result.position).toEqual({ x: 0, z: 0 })
    expect(result.end.x).toBeCloseTo(Math.hypot(4, 4))
    expect(result.end.z).toBe(0)
  })
})

describe('createWall global rotation', () => {
  it('sets non-zero Y rotation for diagonal walls', () => {
    const wall = createWall('l1', { x: 1, z: 1 }, { x: 5, z: 5 })
    expect(wall.transform.rotation.z).toBeCloseTo(-45)
    expect(wall.transform.localRotation).toEqual({ x: 0, y: 0, z: 0 })
    expect(getEffectiveRotation(wall.transform).z).toBeCloseTo(-45)
  })

  it('keeps axis-aligned walls at zero global rotation', () => {
    const wall = createWall('l1', { x: 0, z: 0 }, { x: 4, z: 0 })
    expect(wall.transform.rotation.z).toBe(0)
  })
})

describe('localPointToWorld', () => {
  it('places wall end in world space from local geometry and global rotation', () => {
    const wall = createWall('l1', { x: 0, z: 0 }, { x: 4, z: 4 })
    const { end } = getTransformedWallEndpointsXZ(wall)
    expect(end.x).toBeCloseTo(4)
    expect(end.z).toBeCloseTo(4)
  })
})

describe('transformPoint3D', () => {
  it('rotates around Y at anchor', () => {
    const wall = createWall('l1', { x: 0, z: 0 }, { x: 4, z: 0 })
    const anchor = resolveAnchorPoint3D(wall)
    const rotated = transformPoint3D({ x: 4, y: 0, z: 0 }, anchor, { x: 0, y: 0, z: 90 })
    expect(rotated.x).toBeCloseTo(2)
    expect(rotated.z).toBeCloseTo(-2)
  })

  it('applies X, Y, and Z rotations on different axes', () => {
    const wall = createWall('l1', { x: 0, z: 0 }, { x: 4, z: 0 })
    const anchor = resolveAnchorPoint3D(wall)
    const point = { x: 3, y: 0.5, z: 0.25 }

    const rotatedX = transformPoint3D(point, anchor, { x: 45, y: 0, z: 0 })
    const rotatedY = transformPoint3D(point, anchor, { x: 0, y: 45, z: 0 })
    const rotatedZ = transformPoint3D(point, anchor, { x: 0, y: 0, z: 45 })

    expect(rotatedX.x).not.toBeCloseTo(rotatedY.x)
    expect(rotatedY.z).not.toBeCloseTo(rotatedZ.z)
    expect(rotatedX.y).not.toBeCloseTo(rotatedZ.y)
  })
})

describe('getTransformedWallEndpointsXZ', () => {
  it('applies local rotation on top of global rotation', () => {
    const wall = createWall('l1', { x: 0, z: 0 }, { x: 4, z: 0 })
    wall.transform.anchor = { kind: 'corner', index: 0 }
    wall.transform.localRotation.z = -90
    const { end } = getTransformedWallEndpointsXZ(wall)
    expect(end.x).toBeCloseTo(0)
    expect(end.z).toBeCloseTo(4)
  })
})

describe('migrateWallToGlobalFrame', () => {
  it('moves world geometry into position and global rotation', () => {
    const wall = createWall('l1', { x: 0, z: 0 }, { x: 4, z: 4 })
    const legacy = {
      ...wall,
      params: { ...wall.params, start: { x: 0, z: 0 }, end: { x: 4, z: 4 } },
      transform: {
        ...wall.transform,
        position: { x: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        localRotation: { x: 0, y: 0, z: 0 },
      },
    }
    const migrated = migrateWallToGlobalFrame(legacy)
    expect(migrated.transform.rotation.z).toBeCloseTo(-45)
    expect(migrated.params.end.z).toBe(0)
    const { end } = getTransformedWallEndpointsXZ(migrated)
    expect(end.x).toBeCloseTo(4)
    expect(end.z).toBeCloseTo(4)
  })
})

describe('getObjectPivotXZ', () => {
  it('uses world anchor position', () => {
    const wall = createWall('l1', { x: 2, z: 3 }, { x: 6, z: 3 })
    wall.transform.anchor = { kind: 'corner', index: 0 }
    const pivot = getObjectPivotXZ(wall)
    expect(pivot?.x).toBeCloseTo(2)
    expect(pivot?.z).toBeCloseTo(3)
  })
})

describe('getSelectionPivotXZ', () => {
  it('averages world anchor pivots', () => {
    const wall = createWall('l1', { x: 0, z: 0 }, { x: 4, z: 0 })
    const floor = createFloor('l1', [
      { x: 0, z: 0 },
      { x: 2, z: 0 },
      { x: 2, z: 2 },
    ])
    const pivot = getSelectionPivotXZ([wall, floor])
    const wallPivot = getObjectPivotXZ(wall)!
    const floorPivot = getObjectPivotXZ(floor)!
    expect(pivot.x).toBeCloseTo((wallPivot.x + floorPivot.x) / 2)
    expect(pivot.z).toBeCloseTo((wallPivot.z + floorPivot.z) / 2)
  })
})

describe('withPreservedAnchorChange', () => {
  it('keeps world geometry when anchor changes with local rotation', () => {
    const wall = createWall('l1', { x: 0, z: 0 }, { x: 4, z: 0 })
    wall.transform.localRotation = { x: 0, y: 0, z: 30 }
    const before = getTransformedWallEndpointsXZ(wall)

    const next = withPreservedAnchorChange(wall, { kind: 'corner', index: 0 })
    const moved = { ...wall, transform: next }
    const after = getTransformedWallEndpointsXZ(moved)

    expect(after.start.x).toBeCloseTo(before.start.x)
    expect(after.start.z).toBeCloseTo(before.start.z)
    expect(after.end.x).toBeCloseTo(before.end.x)
    expect(after.end.z).toBeCloseTo(before.end.z)
    expect(anchorKey(next.anchor)).toBe('corner:0')
  })

  it('does not move position when local rotation is zero', () => {
    const wall = createWall('l1', { x: 2, z: 3 }, { x: 6, z: 3 })
    const positionBefore = { ...wall.transform.position }
    const next = withPreservedAnchorChange(wall, { kind: 'corner', index: 2 })
    expect(next.position.x).toBeCloseTo(positionBefore.x)
    expect(next.position.z).toBeCloseTo(positionBefore.z)
  })
})

describe('localPointToWorld with offset position', () => {
  it('includes transform position', () => {
    const wall = createWall('l1', { x: 2, z: 3 }, { x: 6, z: 3 })
    const world = localPointToWorld(wall, { x: 0, y: 0, z: 0 })
    expect(world.x).toBeCloseTo(2)
    expect(world.z).toBeCloseTo(3)
  })
})
