import { useState } from 'react'
import { useProjectStore } from '@/state/projectStore'

export function MaterialsPanel() {
  const project = useProjectStore((s) => s.project)
  const selectedIds = useProjectStore((s) => s.selectedIds)
  const assignMaterial = useProjectStore((s) => s.assignMaterial)
  const addMaterial = useProjectStore((s) => s.addMaterial)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState('#888888')

  const materials = Object.values(project.materials)

  return (
    <div className="flex flex-col border-t border-slate-700">
      <div className="border-b border-slate-700 px-3 py-2 text-xs font-medium text-slate-400">
        Materials
      </div>
      <div className="max-h-48 overflow-y-auto p-2">
        {materials.map((mat) => (
          <button
            key={mat.id}
            type="button"
            className="mb-1 flex w-full items-center gap-2 rounded px-2 py-1 text-left text-xs hover:bg-slate-800"
            onClick={() => {
              const unlocked = selectedIds.filter((id) => !project.objects[id]?.locked)
              if (unlocked.length > 0) assignMaterial(unlocked, mat.id)
            }}
            disabled={selectedIds.length === 0}
          >
            <span
              className="inline-block h-4 w-4 rounded border border-slate-600"
              style={{ backgroundColor: mat.color, opacity: mat.opacity }}
            />
            <span className="text-slate-300">{mat.name}</span>
            <span className="ml-auto text-slate-500">${mat.cost}/m³</span>
          </button>
        ))}
      </div>
      <div className="border-t border-slate-700 p-2">
        <p className="mb-2 text-[10px] text-slate-500">Create custom material</p>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Name"
            className="flex-1 rounded bg-slate-800 px-2 py-1 text-xs"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <input
            type="color"
            className="h-7 w-8 cursor-pointer rounded border-0 bg-transparent"
            value={newColor}
            onChange={(e) => setNewColor(e.target.value)}
          />
          <button
            type="button"
            className="rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
            onClick={() => {
              if (newName.trim()) {
                addMaterial(newName.trim(), newColor)
                setNewName('')
              }
            }}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  )
}
