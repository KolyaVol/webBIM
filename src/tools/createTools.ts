import type { BimObject, ToolType } from '@/types/bim'
import { getRoofBaseHeight } from '@/tools/roofHeight'

export function isCreateTool(tool: ToolType): boolean {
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

export function shouldUseDraftZKeyboard(
  activeTool: ToolType,
  placementFamilyId: string | null,
  placementFixture: { domain: string; subtype: string } | null,
): boolean {
  if (!isCreateTool(activeTool)) return false
  if (activeTool === 'family') return placementFamilyId !== null
  if (activeTool === 'fixture') return placementFixture !== null
  return true
}

export function getDefaultDraftPointZ(
  tool: ToolType,
  objects: Record<string, BimObject>,
  levelId: string,
  levelElevation: number,
): number {
  if (tool === 'roof') return getRoofBaseHeight(objects, levelId)
  return levelElevation
}

export function hasActiveToolDraft(
  toolDraftPoints: { x: number; z: number }[],
  roofDraftCorners: { x: number; y: number; z: number }[],
): boolean {
  return toolDraftPoints.length > 0 || roofDraftCorners.length > 0
}
