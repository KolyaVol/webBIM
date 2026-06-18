import type { BimObject, ToolType } from '@/types/bim'
import { getRoofBaseHeight } from '@/tools/roofHeight'

export function isCreateTool(tool: ToolType): boolean {
  return (
    tool === 'wall' ||
    tool === 'floor' ||
    tool === 'roof' ||
    tool === 'window' ||
    tool === 'door' ||
    tool === 'family'
  )
}

export function shouldUseDraftZKeyboard(
  activeTool: ToolType,
  placementFamilyId: string | null,
): boolean {
  return isCreateTool(activeTool) && (activeTool !== 'family' || placementFamilyId !== null)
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
