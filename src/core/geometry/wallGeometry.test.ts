import { describe, expect, it } from 'vitest'
import { generateWallGeometry } from './wallGeometry'
import { vertexCount } from '@/test/helpers'

describe('generateWallGeometry', () => {
  it('creates geometry for a valid wall', () => {
    const geo = generateWallGeometry({ x: 0, z: 0 }, { x: 5, z: 0 }, 3, 0.2)
    expect(vertexCount(geo)).toBeGreaterThan(0)
    geo.dispose()
  })

  it('returns empty geometry for zero-length wall', () => {
    const geo = generateWallGeometry({ x: 0, z: 0 }, { x: 0, z: 0 }, 3, 0.2)
    expect(vertexCount(geo)).toBe(0)
    geo.dispose()
  })

  it('produces more segments when openings are present', () => {
    const plain = generateWallGeometry({ x: 0, z: 0 }, { x: 6, z: 0 }, 3, 0.2)
    const withOpening = generateWallGeometry(
      { x: 0, z: 0 },
      { x: 6, z: 0 },
      3,
      0.2,
      [{ id: 'w1', width: 1.2, height: 1.2, sillHeight: 0.9, offset: 3 }],
    )
    expect(vertexCount(withOpening)).toBeGreaterThan(vertexCount(plain))
    plain.dispose()
    withOpening.dispose()
  })
})
