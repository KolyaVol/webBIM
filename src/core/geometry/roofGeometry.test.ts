import { describe, expect, it } from 'vitest'
import { generateRoofGeometry } from './roofGeometry'
import { vertexCount } from '@/test/helpers'

const sampleCorners: [
  { x: number; y: number; z: number },
  { x: number; y: number; z: number },
  { x: number; y: number; z: number },
  { x: number; y: number; z: number },
] = [
  { x: 0, y: 0, z: 0 },
  { x: 4, y: 0, z: 0 },
  { x: 0, y: 2, z: 3 },
  { x: 4, y: 2, z: 3 },
]

describe('generateRoofGeometry', () => {
  it('creates geometry for four corners', () => {
    const geo = generateRoofGeometry(sampleCorners, 0.2)
    expect(vertexCount(geo)).toBeGreaterThan(0)
    geo.dispose()
  })
})
