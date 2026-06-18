import { describe, expect, it } from 'vitest'
import { snapPoint, snapValue, projectPointOnWall } from './snap'

describe('snapValue', () => {
  it('snaps to nearest grid step', () => {
    expect(snapValue(0.24, 0.5)).toBe(0)
    expect(snapValue(0.26, 0.5)).toBe(0.5)
    expect(snapValue(1.1, 0.5)).toBe(1)
  })
})

describe('snapPoint', () => {
  it('snaps both axes', () => {
    expect(snapPoint({ x: 1.24, z: 2.76 }, 0.5)).toEqual({ x: 1, z: 3 })
  })
})

describe('projectPointOnWall', () => {
  const start = { x: 0, z: 0 }
  const end = { x: 10, z: 0 }

  it('projects onto wall centerline', () => {
    const result = projectPointOnWall({ x: 5, z: 0 }, start, end)
    expect(result.offset).toBeCloseTo(5)
    expect(result.distance).toBeCloseTo(0)
    expect(result.projected).toEqual({ x: 5, z: 0 })
  })

  it('clamps projection to segment ends', () => {
    const before = projectPointOnWall({ x: -2, z: 0 }, start, end)
    const after = projectPointOnWall({ x: 15, z: 0 }, start, end)
    expect(before.offset).toBe(0)
    expect(after.offset).toBeCloseTo(10)
  })

  it('returns perpendicular distance from wall', () => {
    const result = projectPointOnWall({ x: 5, z: 2 }, start, end)
    expect(result.distance).toBeCloseTo(2)
    expect(result.projected).toEqual({ x: 5, z: 0 })
  })

  it('handles zero-length wall', () => {
    const result = projectPointOnWall({ x: 1, z: 1 }, start, start)
    expect(result.offset).toBe(0)
    expect(result.distance).toBe(Infinity)
    expect(result.projected).toEqual(start)
  })
})
