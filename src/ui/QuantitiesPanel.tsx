import { useMemo } from 'react'
import { useProjectStore } from '@/state/projectStore'
import { calculateQuantities } from '@/core/quantities/quantityTakeoff'
import { exportReportCsv, exportReportJson } from '@/core/quantities/exportReport'

export function QuantitiesPanel() {
  const project = useProjectStore((s) => s.project)

  const report = useMemo(
    () => calculateQuantities(project.objects, project.materials, project.families),
    [project.objects, project.materials, project.families],
  )

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          className="flex-1 rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
          onClick={() => exportReportJson(report, project.name)}
        >
          Export JSON
        </button>
        <button
          type="button"
          className="flex-1 rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
          onClick={() => exportReportCsv(report, project.name)}
        >
          Export CSV
        </button>
      </div>

      {report.materialSummary.length > 0 && (
        <div>
          <p className="mb-1 text-[10px] font-medium text-slate-400">By Material</p>
          <table className="w-full text-[10px]">
            <thead>
              <tr className="text-slate-500">
                <th className="text-left">Material</th>
                <th className="text-right">Vol</th>
                <th className="text-right">Cost</th>
              </tr>
            </thead>
            <tbody>
              {report.materialSummary.map((row) => (
                <tr key={row.materialName} className="text-slate-300">
                  <td>{row.materialName}</td>
                  <td className="text-right">{row.volume.toFixed(2)}</td>
                  <td className="text-right">${row.cost.toFixed(0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-1 text-right text-xs font-medium text-slate-300">
            Total: ${report.totalCost.toFixed(0)}
          </p>
        </div>
      )}

      {report.lines.length > 0 && (
        <div>
          <p className="mb-1 text-[10px] font-medium text-slate-400">By Object</p>
          <div className="max-h-40 overflow-y-auto">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="text-slate-500">
                  <th className="text-left">Name</th>
                  <th className="text-right">Area</th>
                  <th className="text-right">Vol</th>
                </tr>
              </thead>
              <tbody>
                {report.lines.map((line) => (
                  <tr key={line.objectId} className="text-slate-400">
                    <td className="truncate">{line.objectName}</td>
                    <td className="text-right">{line.area.toFixed(1)}</td>
                    <td className="text-right">{line.volume.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {report.lines.length === 0 && (
        <p className="text-xs text-slate-500">Add objects to see quantity calculations.</p>
      )}
    </div>
  )
}
