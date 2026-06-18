import { describe, expect, it } from 'vitest'
import { snapAngleDegrees, constrainPointToAngle, resolveAngleSnapIncrement } from './snapAngle'
import type { ProjectSettings } from '@/types/project'

const defaultSettings: ProjectSettings = {
  gridSize: 0.5,
  snapToGrid: true,
  snapToAngle: false,
  angleSnapIncrement: 15,
}

describe('snapAngleDegrees', () => {
  it('snaps to nearest increment', () => {
    expect(snapAngleDegrees(14, 15)).toBe(15)
    expect(snapAngleDegrees(8, 15)).toBe(15)
    expect(snapAngleDegrees(7, 15)).toBe(0)
    expect(snapAngleDegrees(90, 45)).toBe(90)
  })
})

describe('resolveAngleSnapIncrement', () => {
  it('uses 45 degrees when alt is held', () => {
    expect(resolveAngleSnapIncrement(defaultSettings, true)).toBe(45)
  })

  it('uses project increment when angle snap is enabled', () => {
    expect(
      resolveAngleSnapIncrement({ ...defaultSettings, snapToAngle: true }, false),
    ).toBe(15)
  })

  it('returns null when angle snap is off and alt is not held', () => {
    expect(resolveAngleSnapIncrement(defaultSettings, false)).toBeNull()
  })
})

describe('constrainPointToAngle', () => {
  const from = { x: 0, z: 0 }

  it('keeps distance while snapping direction', () => {
    const to = { x: 10, z: 1 }
    const result = constrainPointToAngle(from, to, 45)
    const dist = Math.hypot(result.x - from.x, result.z - from.z)
    expect(dist).toBeCloseTo(Math.hypot(to.x - from.x, to.z - from.z))
  })

  it('snaps to cardinal direction for 90 degree increment', () => {
    const result = constrainPointToAngle(from, { x: 1, z: 10 }, 90)
    expect(result.x).toBeCloseTo(0)
    expect(result.z).toBeGreaterThan(0)
  })
})
