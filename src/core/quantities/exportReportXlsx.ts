import * as XLSX from 'xlsx'
import type { QuantityReport } from './quantityTakeoff'
import type { SystemsReport } from './systemsTakeoff'

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function exportReportXlsx(
  quantityReport: QuantityReport,
  systemsReport: SystemsReport,
  projectName: string,
): void {
  const wb = XLSX.utils.book_new()

  const quantityRows = quantityReport.lines.map((line) => ({
    Object: line.objectName,
    Category: line.category,
    Material: line.materialName,
    'Area (m²)': line.area,
    'Volume (m³)': line.volume,
    'Weight (kg)': line.weight,
    'Cost ($)': line.cost,
  }))
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(quantityRows), 'Quantities')

  const materialRows = quantityReport.materialSummary.map((row) => ({
    Material: row.materialName,
    'Volume (m³)': row.volume,
    'Weight (kg)': row.weight,
    'Cost ($)': row.cost,
  }))
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(materialRows), 'Materials')

  const plumbingRows = [
    { Metric: 'Total Pipe Length (m)', Value: systemsReport.plumbing.totalPipeLength },
    { Metric: 'Valves', Value: systemsReport.plumbing.fittingCounts.valve },
    { Metric: 'Pumps', Value: systemsReport.plumbing.fittingCounts.pump },
    { Metric: 'Tanks', Value: systemsReport.plumbing.fittingCounts.tank },
    { Metric: 'Tees', Value: systemsReport.plumbing.fittingCounts.tee },
    { Metric: 'Elbows', Value: systemsReport.plumbing.fittingCounts.elbow },
    ...systemsReport.plumbing.bySystem.map((row) => ({
      Metric: `System ${row.group} pipe length (m)`,
      Value: row.pipeLength,
    })),
  ]
  const electricalRows = [
    { Metric: 'Total Cable Length (m)', Value: systemsReport.electrical.totalCableLength },
    { Metric: 'Connected Load (W)', Value: systemsReport.electrical.connectedLoad },
    {
      Metric: 'Est. Consumption (kWh/day)',
      Value: systemsReport.electrical.estimatedConsumptionKwhPerDay,
    },
    ...systemsReport.electrical.byCircuit.map((row) => ({
      Metric: `Circuit ${row.group} load (W)`,
      Value: row.load,
    })),
  ]
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet([...plumbingRows, ...electricalRows]),
    'Systems',
  )

  const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  downloadBlob(blob, `${projectName.replace(/\s+/g, '_')}_report.xlsx`)
}
