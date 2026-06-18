import { describe, expect, it } from 'vitest'
import { wallLength, wallDirection } from './utils'

describe('wallLength', () => {
  it('computes distance between points', () => {
    expect(wallLength({ x: 0, z: 0 }, { x: 3, z: 4 })).toBe(5)
  })
})

describe('wallDirection', () => {
  it('returns normalized direction along wall', () => {
    const dir = wallDirection({ x: 0, z: 0 }, { x: 10, z: 0 })
    expect(dir.x).toBeCloseTo(1)
    expect(dir.y).toBe(0)
    expect(dir.z).toBeCloseTo(0)
  })

  it('falls back for zero-length wall', () => {
    const dir = wallDirection({ x: 1, z: 1 }, { x: 1, z: 1 })
    expect(dir.x).toBe(1)
    expect(dir.z).toBe(0)
  })
})
