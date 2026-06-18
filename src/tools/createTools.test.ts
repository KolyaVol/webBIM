import { describe, expect, it } from 'vitest'
import { createWall } from '@/core/objectFactory'
import { getDefaultDraftPointZ, hasActiveToolDraft, isCreateTool } from './createTools'

describe('isCreateTool', () => {
  it('includes drawing tools', () => {
    expect(isCreateTool('wall')).toBe(true)
    expect(isCreateTool('roof')).toBe(true)
    expect(isCreateTool('pipe')).toBe(true)
    expect(isCreateTool('cable')).toBe(true)
    expect(isCreateTool('fixture')).toBe(true)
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

describe('hasActiveToolDraft', () => {
  it('is false with no draft points', () => {
    expect(hasActiveToolDraft([], [])).toBe(false)
  })

  it('is true when wall or floor draft started', () => {
    expect(hasActiveToolDraft([{ x: 0, z: 0 }], [])).toBe(true)
  })

  it('is true when roof draft started', () => {
    expect(hasActiveToolDraft([], [{ x: 0, y: 0, z: 0 }])).toBe(true)
  })
})
