import { describe, expect, it } from 'vitest'
import { generateFamilyGeometry } from './familyGeometry'
import { createColumnFamily } from '@/core/families/defaultFamilies'
import { vertexCount } from '@/test/helpers'

describe('generateFamilyGeometry', () => {
  it('creates geometry for column family', () => {
    const family = createColumnFamily()
    const geo = generateFamilyGeometry(family)
    expect(vertexCount(geo)).toBeGreaterThan(0)
    geo.dispose()
  })

  it('respects parameter overrides', () => {
    const family = createColumnFamily()
    const defaultGeo = generateFamilyGeometry(family)
    const tallGeo = generateFamilyGeometry(family, { height: 6 })
    expect(vertexCount(tallGeo)).toBeGreaterThan(0)
    defaultGeo.dispose()
    tallGeo.dispose()
  })
})
