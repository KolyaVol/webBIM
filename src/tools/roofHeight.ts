import type { BimObject, WallObject } from '@/types/bim'

export function getRoofBaseHeight(
  objects: Record<string, BimObject>,
  levelId: string,
): number {
  const walls = Object.values(objects).filter(
    (o): o is WallObject => o.category === 'Wall' && o.levelId === levelId,
  )
  if (walls.length === 0) return 0
  return Math.max(...walls.map((w) => w.params.height))
}
