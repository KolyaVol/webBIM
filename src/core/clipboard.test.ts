import { describe, expect, it } from 'vitest'
import { cloneObjectsForPaste } from './clipboard'
import { createDoor, createFloor, createWall, createWindow } from './objectFactory'

describe('cloneObjectsForPaste', () => {
  it('offsets walls and remaps hosted openings', () => {
    const wall = createWall('level-1', { x: 0, z: 0 }, { x: 4, z: 0 })
    const window = createWindow('level-1', wall.id, { offset: 2 })
    const door = createDoor('level-1', wall.id, { offset: 3 })

    const clones = cloneObjectsForPaste([wall, window, door], 'level-2', new Set())

    expect(clones).toHaveLength(3)
    const clonedWall = clones.find((o) => o.category === 'Wall')!
    const clonedWindow = clones.find((o) => o.category === 'Window')!
    expect(clonedWall.levelId).toBe('level-2')
    expect(clonedWall.transform.position.x).toBe(1)
    expect(clonedWindow.hostId).toBe(clonedWall.id)
  })

  it('skips openings without a valid host', () => {
    const window = createWindow('level-1', 'missing-wall', { offset: 1 })
    const clones = cloneObjectsForPaste([window], 'level-1', new Set())
    expect(clones).toHaveLength(0)
  })

  it('offsets floor outlines', () => {
    const floor = createFloor('level-1', [
      { x: 0, z: 0 },
      { x: 2, z: 0 },
      { x: 2, z: 2 },
    ])
    const [clone] = cloneObjectsForPaste([floor], 'level-1', new Set())
    expect(clone.transform.position).toEqual({ x: 1, z: 0 })
  })
})
