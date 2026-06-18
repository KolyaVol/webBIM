import { describe, expect, it } from 'vitest'
import { fixtureVolume, generateFixtureGeometry } from './fixtureGeometry'

describe('fixtureGeometry', () => {
  const params = {
    width: 0.4,
    depth: 0.3,
    height: 0.5,
    elevation: 0,
    group: '',
    load: 0,
  }

  it('computes fixture volume', () => {
    expect(fixtureVolume(params)).toBeCloseTo(0.06)
  })

  it('generates plumbing fixture geometry', () => {
    const geo = generateFixtureGeometry('PlumbingFixture', 'valve', params)
    expect(geo.attributes.position.count).toBeGreaterThan(0)
    geo.dispose()
  })

  it('generates electrical fixture geometry', () => {
    const geo = generateFixtureGeometry('ElectricalFixture', 'light', params)
    expect(geo.attributes.position.count).toBeGreaterThan(0)
    geo.dispose()
  })
})
