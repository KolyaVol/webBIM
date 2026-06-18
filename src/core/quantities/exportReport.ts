import type { QuantityReport } from './quantityTakeoff'

export function exportReportJson(report: QuantityReport, projectName: string): void {
  const blob = new Blob([JSON.stringify({ projectName, ...report }, null, 2)], {
    type: 'application/json',
  })
  downloadBlob(blob, `${projectName.replace(/\s+/g, '_')}_quantities.json`)
}

export function exportReportCsv(report: QuantityReport, projectName: string): void {
  const headers = ['Object', 'Category', 'Material', 'Area (m²)', 'Volume (m³)', 'Weight (kg)', 'Cost ($)']
  const rows = report.lines.map((line) => [
    line.objectName,
    line.category,
    line.materialName,
    line.area.toFixed(2),
    line.volume.toFixed(3),
    line.weight.toFixed(1),
    line.cost.toFixed(2),
  ])
  const csv = [headers, ...rows].map((row) => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  downloadBlob(blob, `${projectName.replace(/\s+/g, '_')}_quantities.csv`)
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
