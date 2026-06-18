import { describe, expect, it } from 'vitest'
import { generateNetworkGeometry, networkSegmentLength, networkVolume } from './networkGeometry'

describe('networkGeometry', () => {
  it('computes segment length', () => {
    const length = networkSegmentLength({
      start: { x: 0, z: 0 },
      end: { x: 3, z: 4 },
      diameter: 0.05,
      elevation: 0,
      group: '',
    })
    expect(length).toBeCloseTo(5)
  })

  it('computes cylindrical volume', () => {
    const volume = networkVolume({
      start: { x: 0, z: 0 },
      end: { x: 10, z: 0 },
      diameter: 0.1,
      elevation: 0,
      group: '',
    })
    expect(volume).toBeCloseTo(Math.PI * 0.05 * 0.05 * 10, 4)
  })

  it('generates geometry with positions', () => {
    const geo = generateNetworkGeometry({
      start: { x: 0, z: 0 },
      end: { x: 2, z: 0 },
      diameter: 0.05,
      elevation: 1,
      group: '',
    })
    expect(geo.attributes.position.count).toBeGreaterThan(0)
    geo.dispose()
  })

  it('aligns cylinder along X axis segment', () => {
    const geo = generateNetworkGeometry({
      start: { x: 0, z: 0 },
      end: { x: 5, z: 0 },
      diameter: 0.1,
      elevation: 0,
      group: '',
    })
    geo.computeBoundingBox()
    const box = geo.boundingBox!
    expect(box.max.x - box.min.x).toBeCloseTo(5, 1)
    expect(box.max.z - box.min.z).toBeCloseTo(0.1, 1)
    expect((box.max.z + box.min.z) / 2).toBeCloseTo(0, 1)
    geo.dispose()
  })

  it('aligns cylinder along Z axis segment', () => {
    const geo = generateNetworkGeometry({
      start: { x: 0, z: 0 },
      end: { x: 0, z: 4 },
      diameter: 0.1,
      elevation: 0,
      group: '',
    })
    geo.computeBoundingBox()
    const box = geo.boundingBox!
    expect(box.max.z - box.min.z).toBeCloseTo(4, 1)
    expect(box.max.x - box.min.x).toBeCloseTo(0.1, 1)
    geo.dispose()
  })

  it('returns empty geometry for zero length', () => {
    const geo = generateNetworkGeometry({
      start: { x: 1, z: 1 },
      end: { x: 1, z: 1 },
      diameter: 0.05,
      elevation: 0,
      group: '',
    })
    expect(geo.attributes.position).toBeUndefined()
    geo.dispose()
  })
})
