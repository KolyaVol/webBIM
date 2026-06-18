import { nanoid } from 'nanoid'
import type { BimObject, Vec2 } from '@/types/bim'

const PASTE_OFFSET = 1

function offsetVec2(v: Vec2, dx: number, dz: number): Vec2 {
  return { x: v.x + dx, z: v.z + dz }
}

export function cloneObjectsForPaste(
  objects: BimObject[],
  activeLevelId: string,
  existingObjectIds: Set<string>,
): BimObject[] {
  const idMap: Record<string, string> = {}
  for (const obj of objects) {
    idMap[obj.id] = nanoid()
  }

  const clones: BimObject[] = []

  for (const obj of objects) {
    const newId = idMap[obj.id]

    if (
      obj.category === 'Wall' ||
      obj.category === 'Floor' ||
      obj.category === 'Roof' ||
      obj.category === 'Family' ||
      obj.category === 'PlumbingFixture' ||
      obj.category === 'ElectricalFixture'
    ) {
      clones.push({
        ...obj,
        id: newId,
        levelId: activeLevelId,
        transform: {
          ...obj.transform,
          position: offsetVec2(obj.transform.position, PASTE_OFFSET, 0),
        },
      })
      continue
    }

    if (obj.category === 'Pipe' || obj.category === 'Cable') {
      clones.push({
        ...obj,
        id: newId,
        levelId: activeLevelId,
        params: {
          ...obj.params,
          start: offsetVec2(obj.params.start, PASTE_OFFSET, 0),
          end: offsetVec2(obj.params.end, PASTE_OFFSET, 0),
        },
      })
      continue
    }

    if (obj.category === 'Window' || obj.category === 'Door') {
      const newHostId = idMap[obj.hostId] ?? obj.hostId
      if (!idMap[obj.hostId] && !existingObjectIds.has(obj.hostId)) {
        continue
      }

      clones.push({
        ...obj,
        id: newId,
        levelId: activeLevelId,
        hostId: newHostId,
        relationships: [{ type: 'hosted', targetId: newHostId }],
      })
    }
  }

  return clones
}
