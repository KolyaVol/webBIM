import type { Camera } from 'three'
import { Vector3 } from 'three'

export type ScreenRect = {
  left: number
  top: number
  right: number
  bottom: number
}

export function normalizeScreenRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): ScreenRect {
  return {
    left: Math.min(x1, x2),
    top: Math.min(y1, y2),
    right: Math.max(x1, x2),
    bottom: Math.max(y1, y2),
  }
}

export function isPointInScreenRect(x: number, y: number, rect: ScreenRect): boolean {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
}

const _projected = new Vector3()

export function projectWorldToClient(
  worldX: number,
  worldY: number,
  worldZ: number,
  camera: Camera,
  canvasRect: DOMRect,
): { x: number; y: number } | null {
  _projected.set(worldX, worldY, worldZ)
  _projected.project(camera)

  if (_projected.z > 1) return null

  return {
    x: canvasRect.left + ((_projected.x + 1) / 2) * canvasRect.width,
    y: canvasRect.top + ((1 - _projected.y) / 2) * canvasRect.height,
  }
}

export function findObjectsInMarquee(
  objectEntries: { id: string; worldX: number; worldY: number; worldZ: number }[],
  rect: ScreenRect,
  camera: Camera,
  canvasRect: DOMRect,
): string[] {
  const matched: string[] = []
  for (const entry of objectEntries) {
    const screen = projectWorldToClient(
      entry.worldX,
      entry.worldY,
      entry.worldZ,
      camera,
      canvasRect,
    )
    if (screen && isPointInScreenRect(screen.x, screen.y, rect)) {
      matched.push(entry.id)
    }
  }
  return matched
}
