import { describe, expect, it } from 'vitest'
import { computeSlopeFromCorners, migrateLegacyRoofOutline, roofQuadArea } from './roofCorners'
import { generateRoofGeometry } from './geometry/roofGeometry'
import { vertexCount } from '@/test/helpers'

const sampleCorners: [
  { x: number; y: number; z: number },
  { x: number; y: number; z: number },
  { x: number; y: number; z: number },
  { x: number; y: number; z: number },
] = [
  { x: 0, y: 3, z: 0 },
  { x: 5, y: 3, z: 0 },
  { x: 0, y: 5, z: 4 },
  { x: 5, y: 5, z: 4 },
]

describe('migrateLegacyRoofOutline', () => {
  it('places bottom corners at bottomY and top corners higher', () => {
    const clicks: [{ x: number; z: number }, { x: number; z: number }, { x: number; z: number }, { x: number; z: number }] = [
      { x: 0, z: 0 },
      { x: 5, z: 0 },
      { x: 0, z: 4 },
      { x: 5, z: 4 },
    ]
    const corners = migrateLegacyRoofOutline(clicks, 3, 25)
    expect(corners[0]).toEqual({ x: 0, y: 3, z: 0 })
    expect(corners[1]).toEqual({ x: 5, y: 3, z: 0 })
    expect(corners[2].y).toBeGreaterThan(3)
    expect(corners[3].y).toBeGreaterThan(3)
  })
})

describe('generateRoofGeometry', () => {
  it('creates geometry for four corners', () => {
    const geo = generateRoofGeometry(sampleCorners, 0.2)
    expect(vertexCount(geo)).toBeGreaterThan(0)
    geo.dispose()
  })
})

describe('roofQuadArea', () => {
  it('returns positive area for sloped quad', () => {
    expect(roofQuadArea(sampleCorners)).toBeGreaterThan(0)
  })
})

describe('computeSlopeFromCorners', () => {
  it('returns positive slope for raised top edge', () => {
    expect(computeSlopeFromCorners(sampleCorners)).toBeGreaterThan(0)
  })
})
