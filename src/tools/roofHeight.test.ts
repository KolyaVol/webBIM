import { describe, expect, it } from 'vitest'
import { getRoofBaseHeight } from './roofHeight'
import { createWall } from '@/core/objectFactory'

describe('getRoofBaseHeight', () => {
  it('returns 0 when level has no walls', () => {
    expect(getRoofBaseHeight({}, 'level-1')).toBe(0)
  })

  it('returns tallest wall height on the level', () => {
    const wallA = createWall('level-1', { x: 0, z: 0 }, { x: 3, z: 0 })
    wallA.params.height = 3
    const wallB = createWall('level-1', { x: 0, z: 0 }, { x: 2, z: 0 })
    wallB.params.height = 2.5

    expect(
      getRoofBaseHeight({ [wallA.id]: wallA, [wallB.id]: wallB }, 'level-1'),
    ).toBe(3)
  })
})
