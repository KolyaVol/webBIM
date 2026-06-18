import type { ToolType } from '@/types/bim'
import { useProjectStore } from '@/state/projectStore'
import { EditActions } from '@/ui/EditActions'

const tools: { id: ToolType; label: string }[] = [
  { id: 'select', label: 'Select' },
  { id: 'rotate', label: 'Rotate' },
  { id: 'wall', label: 'Wall' },
  { id: 'floor', label: 'Floor' },
  { id: 'window', label: 'Window' },
  { id: 'door', label: 'Door' },
]

export function Toolbar() {
  const activeTool = useProjectStore((s) => s.activeTool)
  const setTool = useProjectStore((s) => s.setTool)

  return (
    <div className="flex flex-col bg-slate-900">
      <EditActions />
      <div className="flex flex-col gap-1 p-2">
      {tools.map((tool) => (
        <button
          key={tool.id}
          type="button"
          className={`rounded px-3 py-2 text-left text-xs ${
            activeTool === tool.id
              ? 'bg-blue-600 text-white'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
          onClick={() => setTool(tool.id)}
        >
          {tool.label}
        </button>
      ))}
      <p className="mt-2 px-1 text-[10px] leading-tight text-slate-500">
        Floor: click points, Enter or double-click to finish. Esc to cancel.
        Rotate: select a wall or floor, then drag in the viewport.
      </p>
      </div>
    </div>
  )
}
