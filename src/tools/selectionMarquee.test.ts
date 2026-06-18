import { PerspectiveCamera } from 'three'
import { describe, expect, it } from 'vitest'
import {
  findObjectsInMarquee,
  isPointInScreenRect,
  normalizeScreenRect,
  projectWorldToClient,
} from './selectionMarquee'

describe('normalizeScreenRect', () => {
  it('orders corners regardless of drag direction', () => {
    expect(normalizeScreenRect(10, 20, 5, 15)).toEqual({
      left: 5,
      top: 15,
      right: 10,
      bottom: 20,
    })
  })
})

describe('isPointInScreenRect', () => {
  const rect = { left: 0, top: 0, right: 100, bottom: 100 }

  it('includes points on edges', () => {
    expect(isPointInScreenRect(50, 50, rect)).toBe(true)
    expect(isPointInScreenRect(0, 0, rect)).toBe(true)
    expect(isPointInScreenRect(100, 100, rect)).toBe(true)
  })

  it('excludes points outside', () => {
    expect(isPointInScreenRect(-1, 50, rect)).toBe(false)
    expect(isPointInScreenRect(101, 50, rect)).toBe(false)
  })
})

describe('findObjectsInMarquee', () => {
  const canvasRect = { left: 0, top: 0, width: 200, height: 200 } as DOMRect

  const camera = new PerspectiveCamera(50, 1, 0.1, 1000)
  camera.position.set(0, 10, 0)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()

  it('returns objects whose projected pivot lies inside marquee', () => {
    const entries = [
      { id: 'a', worldX: 0, worldY: 0, worldZ: 0 },
      { id: 'b', worldX: 1000, worldY: 0, worldZ: 1000 },
    ]
    const origin = projectWorldToClient(0, 0, 0, camera, canvasRect)
    expect(origin).not.toBeNull()
    const rect = normalizeScreenRect(
      origin!.x - 10,
      origin!.y - 10,
      origin!.x + 10,
      origin!.y + 10,
    )
    const matched = findObjectsInMarquee(entries, rect, camera, canvasRect)
    expect(matched).toContain('a')
    expect(matched).not.toContain('b')
  })
})
