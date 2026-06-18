import { describe, expect, it } from 'vitest'
import { generateOpeningGeometry } from './openingGeometry'
import { vertexCount } from '@/test/helpers'

describe('generateOpeningGeometry', () => {
  const hostStart = { x: 0, z: 0 }
  const hostEnd = { x: 6, z: 0 }

  it('creates window geometry', () => {
    const geo = generateOpeningGeometry(hostStart, hostEnd, 0.2, {
      width: 1.2,
      height: 1.2,
      sillHeight: 0.9,
      offset: 3,
    }, 'Window')
    expect(vertexCount(geo)).toBeGreaterThan(0)
    geo.dispose()
  })

  it('creates door geometry', () => {
    const geo = generateOpeningGeometry(hostStart, hostEnd, 0.2, {
      width: 0.9,
      height: 2.1,
      sillHeight: 0,
      offset: 1,
    }, 'Door')
    expect(vertexCount(geo)).toBeGreaterThan(0)
    geo.dispose()
  })
})
