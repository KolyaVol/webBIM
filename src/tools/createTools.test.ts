import { describe, expect, it } from 'vitest'
import { createWall } from '@/core/objectFactory'
import { getDefaultDraftPointZ, isCreateTool } from './createTools'

describe('isCreateTool', () => {
  it('includes drawing tools', () => {
    expect(isCreateTool('wall')).toBe(true)
    expect(isCreateTool('roof')).toBe(true)
    expect(isCreateTool('select')).toBe(false)
  })
})

describe('getDefaultDraftPointZ', () => {
  it('uses wall height for roof on level', () => {
    const wall = createWall('l1', { x: 0, z: 0 }, { x: 1, z: 0 })
    expect(getDefaultDraftPointZ('roof', { [wall.id]: wall }, 'l1', 0)).toBe(3)
  })

  it('uses level elevation for ground tools', () => {
    expect(getDefaultDraftPointZ('floor', {}, 'l1', 2.5)).toBe(2.5)
  })
})
