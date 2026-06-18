import { describe, expect, it } from 'vitest'
import { canonicalizeFloorFromWorld } from './geometryCanonicalize'
import { createFloor, createRoof } from './objectFactory'
import { localPointToWorld } from './transform'

describe('canonicalizeFloorFromWorld', () => {
  it('stores outline relative to position', () => {
    const world = [
      { x: 5, z: 2 },
      { x: 8, z: 2 },
      { x: 8, z: 5 },
      { x: 5, z: 5 },
    ]
    const canonical = canonicalizeFloorFromWorld(world)
    expect(canonical.position).toEqual({ x: 5, z: 2 })
    expect(canonical.localOutline[0]).toEqual({ x: 0, z: 0 })
    expect(canonical.localOutline[1]).toEqual({ x: 3, z: 0 })
    expect(canonical.localOutline[2]).toEqual({ x: 3, z: 3 })
    expect(canonical.localOutline[3]).toEqual({ x: 0, z: 3 })
  })
})

describe('polygon object placement', () => {
  it('places floor corners at clicked world coordinates', () => {
    const world = [
      { x: 5, z: 2 },
      { x: 8, z: 2 },
      { x: 8, z: 5 },
      { x: 5, z: 5 },
    ]
    const floor = createFloor('l1', world)
    for (let i = 0; i < world.length; i++) {
      const corner = localPointToWorld(floor, {
        x: floor.params.outline[i].x,
        y: 0,
        z: floor.params.outline[i].z,
      })
      expect(corner.x).toBeCloseTo(world[i].x)
      expect(corner.z).toBeCloseTo(world[i].z)
    }
  })

  it('places roof corners at clicked world coordinates with user heights', () => {
    const corners: [
      { x: number; y: number; z: number },
      { x: number; y: number; z: number },
      { x: number; y: number; z: number },
      { x: number; y: number; z: number },
    ] = [
      { x: 4, y: 3, z: 1 },
      { x: 7, y: 3, z: 1 },
      { x: 4, y: 5, z: 4 },
      { x: 7, y: 5, z: 4 },
    ]
    const roof = createRoof('l1', corners)
    expect(roof.params.corners[0]).toEqual({ x: 4, y: 3, z: 1 })
    expect(roof.params.corners[2].y).toBe(5)
    expect(roof.transform.position).toEqual({ x: 0, z: 0 })
  })
})
