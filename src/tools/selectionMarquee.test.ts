import { PerspectiveCamera } from 'three'
import { describe, expect, it } from 'vitest'
import { createPipe, createWall } from '@/core/objectFactory'
import {
  findObjectsInMarquee,
  getObjectWorldBoundsPoints,
  isPointInScreenRect,
  normalizeScreenRect,
  projectPointsToScreenBounds,
  projectWorldToClient,
  screenRectsIntersect,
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

describe('screenRectsIntersect', () => {
  it('detects partial overlap', () => {
    expect(
      screenRectsIntersect(
        { left: 0, top: 0, right: 100, bottom: 100 },
        { left: 80, top: 80, right: 120, bottom: 120 },
      ),
    ).toBe(true)
  })

  it('rejects separated rects', () => {
    expect(
      screenRectsIntersect(
        { left: 0, top: 0, right: 10, bottom: 10 },
        { left: 20, top: 20, right: 30, bottom: 30 },
      ),
    ).toBe(false)
  })
})

describe('findObjectsInMarquee', () => {
  const canvasRect = { left: 144, top: 48, width: 800, height: 600 } as DOMRect

  const camera = new PerspectiveCamera(50, 800 / 600, 0.1, 1000)
  camera.position.set(12, 10, 12)
  camera.lookAt(0, 0, 0)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()

  it('returns objects whose bounds overlap marquee', () => {
    const wall = createWall('l1', { x: 0, z: 0 }, { x: 4, z: 0 })
    const screenBounds = projectPointsToScreenBounds(
      getObjectWorldBoundsPoints(wall, 0),
      camera,
      canvasRect,
    )
    expect(screenBounds).not.toBeNull()
    const rect = normalizeScreenRect(
      screenBounds!.left + 10,
      screenBounds!.top + 10,
      screenBounds!.right - 10,
      screenBounds!.bottom - 10,
    )
    const matched = findObjectsInMarquee(
      [{ id: wall.id, object: wall, elevation: 0 }],
      rect,
      camera,
      canvasRect,
    )
    expect(matched).toContain(wall.id)
  })

  it('selects pipe when marquee overlaps only part of its screen bounds', () => {
    const pipe = createPipe('l1', { x: 0, z: 0 }, { x: 10, z: 0 })
    const screenBounds = projectPointsToScreenBounds(
      getObjectWorldBoundsPoints(pipe, 0),
      camera,
      canvasRect,
    )
    expect(screenBounds).not.toBeNull()

    const width = screenBounds!.right - screenBounds!.left
    const height = screenBounds!.bottom - screenBounds!.top
    const rect = normalizeScreenRect(
      screenBounds!.right - width * 0.25,
      screenBounds!.top,
      screenBounds!.right,
      screenBounds!.bottom,
    )
    expect(screenRectsIntersect(screenBounds!, rect)).toBe(true)

    const matched = findObjectsInMarquee(
      [{ id: pipe.id, object: pipe, elevation: 0 }],
      rect,
      camera,
      canvasRect,
    )
    expect(matched).toContain(pipe.id)
  })

  it('selects pipe when marquee catches only a thin slice of its thickness', () => {
    const pipe = createPipe('l1', { x: 2, z: 2 }, { x: 8, z: 2 })
    const screenBounds = projectPointsToScreenBounds(
      getObjectWorldBoundsPoints(pipe, 0),
      camera,
      canvasRect,
    )
    expect(screenBounds).not.toBeNull()

    const midX = (screenBounds!.left + screenBounds!.right) / 2
    const rect = normalizeScreenRect(
      midX - 20,
      screenBounds!.bottom - 2,
      midX + 20,
      screenBounds!.bottom + 20,
    )
    expect(screenRectsIntersect(screenBounds!, rect)).toBe(true)

    const matched = findObjectsInMarquee(
      [{ id: pipe.id, object: pipe, elevation: 0 }],
      rect,
      camera,
      canvasRect,
    )
    expect(matched).toContain(pipe.id)
  })

  it('does not select pipe when marquee is fully outside', () => {
    const pipe = createPipe('l1', { x: 0, z: 0 }, { x: 10, z: 0 })
    const screen = projectWorldToClient(0, 0, 0, camera, canvasRect)
    expect(screen).not.toBeNull()
    const rect = normalizeScreenRect(screen!.x - 200, screen!.y - 200, screen!.x - 150, screen!.y - 150)
    const matched = findObjectsInMarquee(
      [{ id: pipe.id, object: pipe, elevation: 0 }],
      rect,
      camera,
      canvasRect,
    )
    expect(matched).not.toContain(pipe.id)
  })
})
