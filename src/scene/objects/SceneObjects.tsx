import { useProjectStore } from '@/state/projectStore'
import { BimObjectRenderer } from './BimObjectRenderer'

export function SceneObjects() {
  const project = useProjectStore((s) => s.project)
  const activeLevelId = useProjectStore((s) => s.activeLevelId)
  const selectedIds = useProjectStore((s) => s.selectedIds)
  const select = useProjectStore((s) => s.select)

  const level = project.levels.find((l) => l.id === activeLevelId)
  const elevation = level?.elevation ?? 0

  const objects = Object.values(project.objects).filter((o) => o.levelId === activeLevelId)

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
    </group>
  )
}
