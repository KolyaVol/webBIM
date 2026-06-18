import { useProjectStore } from '@/state/projectStore'
import type { ProjectSettings } from '@/types/project'

const GRID_PRESETS = [0.1, 0.25, 0.5, 1.0]
const ANGLE_PRESETS = [1, 5, 15, 45, 90]

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-2">
      <span className="text-xs text-slate-300">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="rounded"
      />
    </label>
  )
}

function PresetButtons({
  presets,
  value,
  onChange,
  suffix = '',
}: {
  presets: number[]
  value: number
  onChange: (v: number) => void
  suffix?: string
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {presets.map((preset) => (
        <button
          key={preset}
          type="button"
          className={`rounded px-2 py-0.5 text-[10px] ${
            value === preset
              ? 'bg-blue-600 text-white'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
          }`}
          onClick={() => onChange(preset)}
        >
          {preset}
          {suffix}
        </button>
      ))}
    </div>
  )
}

export function SettingsPanel({ hideTitle = false }: { hideTitle?: boolean }) {
  const settings = useProjectStore((s) => s.project.settings)
  const updateProjectSettings = useProjectStore((s) => s.updateProjectSettings)

  const patch = (p: Partial<ProjectSettings>) => updateProjectSettings(p)

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {!hideTitle && (
        <div className="border-b border-slate-700 px-3 py-2 text-xs font-medium text-slate-400">
          Project Settings
        </div>
      )}
      <div className="space-y-4 overflow-y-auto p-3">
        <section className="space-y-2">
          <h3 className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
            Coordinate Snap
          </h3>
          <ToggleRow
            label="Snap to grid"
            checked={settings.snapToGrid}
            onChange={(snapToGrid) => patch({ snapToGrid })}
          />
          <div className="space-y-1">
            <span className="text-xs text-slate-400">Grid increment (m)</span>
            <PresetButtons presets={GRID_PRESETS} value={settings.gridSize} onChange={(gridSize) => patch({ gridSize })} />
            <input
              type="number"
              min={0.01}
              step={0.01}
              className="mt-1 w-full rounded bg-slate-800 px-2 py-1 text-xs"
              value={settings.gridSize}
              onChange={(e) => {
                const gridSize = Number(e.target.value)
                if (gridSize > 0) patch({ gridSize })
              }}
            />
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
            Angle Snap
          </h3>
          <ToggleRow
            label="Snap to angles"
            checked={settings.snapToAngle}
            onChange={(snapToAngle) => patch({ snapToAngle })}
          />
          <div className="space-y-1">
            <span className="text-xs text-slate-400">Angle increment (°)</span>
            <PresetButtons
              presets={ANGLE_PRESETS}
              value={settings.angleSnapIncrement}
              onChange={(angleSnapIncrement) => patch({ angleSnapIncrement })}
              suffix="°"
            />
            <input
              type="number"
              min={0.1}
              step={0.1}
              className="mt-1 w-full rounded bg-slate-800 px-2 py-1 text-xs"
              value={settings.angleSnapIncrement}
              onChange={(e) => {
                const angleSnapIncrement = Number(e.target.value)
                if (angleSnapIncrement > 0) patch({ angleSnapIncrement })
              }}
            />
          </div>
        </section>
      </div>
    </div>
  )
}
