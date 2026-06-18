import * as THREE from 'three'
import type { BimObject, ToolType, Vec2 } from '@/types/bim'
import { getRoofBaseHeight } from '@/tools/roofHeight'

const DEFAULT_WALL_HEIGHT = 3

export function isDraftPreviewTool(tool: ToolType): boolean {
  return (
    tool === 'wall' ||
    tool === 'floor' ||
    tool === 'roof' ||
    tool === 'window' ||
    tool === 'door' ||
    tool === 'family' ||
    tool === 'pipe' ||
    tool === 'cable' ||
    tool === 'fixture'
  )
}

export function shouldShowFamilyPreview(tool: ToolType, placementFamilyId: string | null): boolean {
  return tool === 'family' && placementFamilyId !== null
}

export function shouldShowFixturePreview(
  tool: ToolType,
  placementFixture: { domain: string; subtype: string } | null,
): boolean {
  return tool === 'fixture' && placementFixture !== null
}

export function draftPreviewColor(tool: ToolType): string {
  switch (tool) {
    case 'wall':
      return '#a78bfa'
    case 'floor':
      return '#38bdf8'
    case 'roof':
      return '#f59e0b'
    case 'window':
      return '#67e8f9'
    case 'door':
      return '#fb923c'
    case 'family':
      return '#c084fc'
    case 'pipe':
      return '#38bdf8'
    case 'cable':
      return '#fbbf24'
    case 'fixture':
      return '#22d3ee'
    default:
      return '#94a3b8'
  }
}

export function getDraftGroundY(
  tool: ToolType,
  elevation: number,
  objects: Record<string, BimObject>,
  levelId: string,
): number {
  if (tool === 'roof') {
    return elevation + getRoofBaseHeight(objects, levelId) + 0.02
  }
  return elevation + 0.02
}

export function toLinePoints3D(points: Vec2[], y: number): [number, number, number][] {
  return points.map((p) => [p.x, y, p.z])
}

export function buildPolygonShape(points: Vec2[]): THREE.Shape | null {
  if (points.length < 3) return null
  const shape = new THREE.Shape()
  shape.moveTo(points[0].x, points[0].z)
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i].x, points[i].z)
  }
  shape.closePath()
  return shape
}

export function getDefaultWallHeight(): number {
  return DEFAULT_WALL_HEIGHT
}

export function defaultOpeningSize(kind: 'window' | 'door'): {
  width: number
  height: number
  sillHeight: number
} {
  return kind === 'window'
    ? { width: 1.2, height: 1.2, sillHeight: 0.9 }
    : { width: 0.9, height: 2.1, sillHeight: 0 }
}
