import { useMemo } from 'react'
import { useProjectStore } from '@/state/projectStore'

export function FamiliesPanel() {
  const familiesRecord = useProjectStore((s) => s.project.families)
  const families = useMemo(() => Object.values(familiesRecord), [familiesRecord])
  const placementFamilyId = useProjectStore((s) => s.placementFamilyId)
  const setPlacementFamily = useProjectStore((s) => s.setPlacementFamily)

  return (
    <div className="space-y-2">
      <p className="text-[10px] text-slate-500">Select a family, then click in the viewport to place.</p>
      {families.map((family) => (
        <button
          key={family.id}
          type="button"
          className={`w-full rounded px-2 py-1.5 text-left text-xs ${
            placementFamilyId === family.id
              ? 'bg-blue-600 text-white'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
          onClick={() => setPlacementFamily(placementFamilyId === family.id ? null : family.id)}
        >
          {family.name}
          <span className="ml-2 text-slate-500">
            {family.parameters.map((p) => p.name).join(', ')}
          </span>
        </button>
      ))}
      {families.length === 0 && (
        <p className="text-xs text-slate-500">No families defined. Import from a catalog.</p>
      )}
    </div>
  )
}
