import { useMemo } from 'react'
import { useProjectStore } from '@/state/projectStore'
import { calculateQuantities } from '@/core/quantities/quantityTakeoff'
import { calculateSystemsReport } from '@/core/quantities/systemsTakeoff'
import { exportReportCsv, exportReportJson } from '@/core/quantities/exportReport'
import { exportReportXlsx } from '@/core/quantities/exportReportXlsx'
import { exportReportPdf } from '@/core/quantities/exportReportPdf'

export function QuantitiesPanel() {
  const project = useProjectStore((s) => s.project)

  const report = useMemo(
    () => calculateQuantities(project.objects, project.materials, project.families),
    [project.objects, project.materials, project.families],
  )

  const systemsReport = useMemo(
    () => calculateSystemsReport(project.objects),
    [project.objects],
  )

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          className="rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
          onClick={() => exportReportJson(report, project.name)}
        >
          Export JSON
        </button>
        <button
          type="button"
          className="rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
          onClick={() => exportReportCsv(report, project.name)}
        >
          Export CSV
        </button>
        <button
          type="button"
          className="rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
          onClick={() => exportReportXlsx(report, systemsReport, project.name)}
        >
          Export XLSX
        </button>
        <button
          type="button"
          className="rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
          onClick={() => exportReportPdf(report, systemsReport, project.name)}
        >
          Export PDF
        </button>
      </div>

      <div>
        <p className="mb-1 text-[10px] font-medium text-slate-400">Plumbing</p>
        <p className="text-[10px] text-slate-400">
          Pipe length: {systemsReport.plumbing.totalPipeLength.toFixed(2)} m
        </p>
        <p className="text-[10px] text-slate-500">
          Fittings: V{systemsReport.plumbing.fittingCounts.valve} P
          {systemsReport.plumbing.fittingCounts.pump} T
          {systemsReport.plumbing.fittingCounts.tank} Tee
          {systemsReport.plumbing.fittingCounts.tee} E
          {systemsReport.plumbing.fittingCounts.elbow}
        </p>
      </div>

      <div>
        <p className="mb-1 text-[10px] font-medium text-slate-400">Electrical</p>
        <p className="text-[10px] text-slate-400">
          Cable length: {systemsReport.electrical.totalCableLength.toFixed(2)} m
        </p>
        <p className="text-[10px] text-slate-400">
          Connected load: {systemsReport.electrical.connectedLoad.toFixed(0)} W
        </p>
        <p className="text-[10px] text-slate-500">
          Est. consumption: {systemsReport.electrical.estimatedConsumptionKwhPerDay.toFixed(2)}{' '}
          kWh/day
        </p>
        {systemsReport.electrical.byCircuit.length > 0 && (
          <table className="mt-1 w-full text-[10px]">
            <thead>
              <tr className="text-slate-500">
                <th className="text-left">Circuit</th>
                <th className="text-right">Load (W)</th>
              </tr>
            </thead>
            <tbody>
              {systemsReport.electrical.byCircuit.map((row) => (
                <tr key={row.group} className="text-slate-400">
                  <td>{row.group}</td>
                  <td className="text-right">{row.load.toFixed(0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
