import { useMemo } from 'react'
import { useProjectStore } from '@/state/projectStore'
import { BimObjectRenderer } from './BimObjectRenderer'
import { AnchorAxesGizmo } from './AnchorAxesGizmo'
import { canRotateObject } from '@/core/transform'

export function SceneObjects() {
  const project = useProjectStore((s) => s.project)
  const activeLevelId = useProjectStore((s) => s.activeLevelId)
  const selectedIds = useProjectStore((s) => s.selectedIds)
  const select = useProjectStore((s) => s.select)

  const level = project.levels.find((l) => l.id === activeLevelId)
  const elevation = level?.elevation ?? 0

  const objects = Object.values(project.objects).filter((o) => o.levelId === activeLevelId)

  const selectedObject = useMemo(() => {
    if (selectedIds.length !== 1) return null
    const obj = project.objects[selectedIds[0]]
    if (!obj || !canRotateObject(obj)) return null
    return obj
  }, [selectedIds, project.objects])

  return (
    <group>
      {objects.map((obj) => (
        <BimObjectRenderer
          key={obj.id}
          object={obj}
          selected={selectedIds.includes(obj.id)}
          elevation={elevation}
          onSelect={(id, additive) => select([id], additive)}
        />
      ))}
      {selectedObject && <AnchorAxesGizmo object={selectedObject} elevation={elevation} />}
    </group>
  )
}
