import type { ElectricalFixtureSubtype, PlumbingFixtureSubtype } from '@/types/bim'
import { useProjectStore } from '@/state/projectStore'

const PLUMBING_FIXTURES: { subtype: PlumbingFixtureSubtype; label: string }[] = [
  { subtype: 'valve', label: 'Valve' },
  { subtype: 'pump', label: 'Pump' },
  { subtype: 'tank', label: 'Tank' },
  { subtype: 'tee', label: 'Tee' },
  { subtype: 'elbow', label: 'Elbow' },
]

const ELECTRICAL_FIXTURES: { subtype: ElectricalFixtureSubtype; label: string }[] = [
  { subtype: 'panel', label: 'Panel' },
  { subtype: 'switch', label: 'Switch' },
  { subtype: 'outlet', label: 'Outlet' },
  { subtype: 'light', label: 'Light' },
]

export function SystemsPanel() {
  const placementFixture = useProjectStore((s) => s.placementFixture)
  const setPlacementFixture = useProjectStore((s) => s.setPlacementFixture)

  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1 text-[10px] font-medium text-slate-400">Plumbing Fixtures</p>
        <div className="flex flex-wrap gap-1">
          {PLUMBING_FIXTURES.map(({ subtype, label }) => {
            const active =
              placementFixture?.domain === 'plumbing' && placementFixture.subtype === subtype
            return (
              <button
                key={subtype}
                type="button"
                className={`rounded px-2 py-1 text-[10px] ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
                onClick={() =>
                  setPlacementFixture(
                    active ? null : { domain: 'plumbing', subtype },
                  )
                }
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>
      <div>
        <p className="mb-1 text-[10px] font-medium text-slate-400">Electrical Fixtures</p>
        <div className="flex flex-wrap gap-1">
          {ELECTRICAL_FIXTURES.map(({ subtype, label }) => {
            const active =
              placementFixture?.domain === 'electrical' && placementFixture.subtype === subtype
            return (
              <button
                key={subtype}
                type="button"
                className={`rounded px-2 py-1 text-[10px] ${
                  active
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
                onClick={() =>
                  setPlacementFixture(
                    active ? null : { domain: 'electrical', subtype },
                  )
                }
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>
      {placementFixture && (
        <p className="text-[10px] text-slate-500">
          Placing {placementFixture.subtype} — click in viewport. Set Z in terminal.
        </p>
      )}
    </div>
  )
}
