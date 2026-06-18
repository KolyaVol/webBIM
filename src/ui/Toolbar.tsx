import type { ToolType } from '@/types/bim'
import { useProjectStore } from '@/state/projectStore'
import { EditActions } from '@/ui/EditActions'

const tools: { id: ToolType; label: string }[] = [
  { id: 'select', label: 'Select' },
  { id: 'rotate', label: 'Rotate' },
  { id: 'wall', label: 'Wall' },
  { id: 'floor', label: 'Floor' },
  { id: 'roof', label: 'Roof' },
  { id: 'window', label: 'Window' },
  { id: 'door', label: 'Door' },
  { id: 'family', label: 'Family' },
  { id: 'pipe', label: 'Pipe' },
  { id: 'cable', label: 'Cable' },
]

export function Toolbar() {
  const activeTool = useProjectStore((s) => s.activeTool)
  const toolDraftPoints = useProjectStore((s) => s.toolDraftPoints)
  const roofDraftCorners = useProjectStore((s) => s.roofDraftCorners)
  const setTool = useProjectStore((s) => s.setTool)

  const draftHint =
    activeTool === 'floor' && toolDraftPoints.length > 0
      ? `Floor: ${toolDraftPoints.length} point(s) — Enter or double-click to finish`
      : activeTool === 'roof' && roofDraftCorners.length > 0
        ? `Roof: point ${roofDraftCorners.length}/4 — set Z in terminal, click plan`
        : activeTool === 'roof'
          ? 'Roof: set Z in terminal, click 4 points on plan'
          : activeTool === 'wall' && toolDraftPoints.length === 1
            ? 'Wall: click end point'
            : activeTool === 'wall'
              ? 'Wall: click start point'
              : activeTool === 'pipe' && toolDraftPoints.length === 1
                ? 'Pipe: click end point'
                : activeTool === 'pipe'
                  ? 'Pipe: click start point'
                  : activeTool === 'cable' && toolDraftPoints.length === 1
                    ? 'Cable: click end point'
                    : activeTool === 'cable'
                      ? 'Cable: click start point'
                      : activeTool === 'window' || activeTool === 'door'
                ? 'Click a wall to place opening'
                : activeTool === 'family'
                  ? 'Click to place family'
                  : activeTool === 'fixture'
                    ? 'Click to place fixture'
                    : null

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
        {draftHint && (
          <p className="mt-1 rounded bg-amber-900/40 px-2 py-1 text-[10px] leading-tight text-amber-200">
            {draftHint}
          </p>
        )}
        <p className="mt-2 px-1 text-[10px] leading-tight text-slate-500">
          Coordinates &amp; Z in bottom-left terminal. Esc or RMB to cancel draft.
        </p>
      </div>
    </div>
  )
}
