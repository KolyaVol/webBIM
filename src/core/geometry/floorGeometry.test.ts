import { describe, expect, it } from 'vitest'
import { generateFloorGeometry } from './floorGeometry'
import { vertexCount } from '@/test/helpers'

describe('generateFloorGeometry', () => {
  it('creates geometry for valid polygon', () => {
    const geo = generateFloorGeometry(
      [
        { x: 0, z: 0 },
        { x: 4, z: 0 },
        { x: 4, z: 3 },
        { x: 0, z: 3 },
      ],
      0.25,
    )
    expect(vertexCount(geo)).toBeGreaterThan(0)
    geo.dispose()
  })

  it('returns empty geometry for fewer than three points', () => {
    const geo = generateFloorGeometry(
      [
        { x: 0, z: 0 },
        { x: 1, z: 0 },
      ],
      0.25,
    )
    expect(vertexCount(geo)).toBe(0)
    geo.dispose()
  })
})
