import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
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

export function exportReportPdf(
  quantityReport: QuantityReport,
  systemsReport: SystemsReport,
  projectName: string,
): void {
  const doc = new jsPDF()
  let y = 14

  doc.setFontSize(14)
  doc.text(`${projectName} — Quantity Report`, 14, y)
  y += 8

  autoTable(doc, {
    startY: y,
    head: [['Object', 'Category', 'Material', 'Area', 'Volume', 'Cost']],
    body: quantityReport.lines.map((line) => [
      line.objectName,
      line.category,
      line.materialName,
      line.area.toFixed(2),
      line.volume.toFixed(3),
      line.cost.toFixed(2),
    ]),
    theme: 'striped',
    styles: { fontSize: 8 },
  })

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8

  doc.setFontSize(11)
  doc.text('Materials', 14, y)
  y += 4

  autoTable(doc, {
    startY: y,
    head: [['Material', 'Volume', 'Weight', 'Cost']],
    body: quantityReport.materialSummary.map((row) => [
      row.materialName,
      row.volume.toFixed(2),
      row.weight.toFixed(1),
      row.cost.toFixed(2),
    ]),
    theme: 'striped',
    styles: { fontSize: 8 },
  })

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8

  doc.setFontSize(11)
  doc.text('Systems', 14, y)
  y += 4

  const systemsBody = [
    ['Total pipe length (m)', systemsReport.plumbing.totalPipeLength.toFixed(2)],
    ['Total cable length (m)', systemsReport.electrical.totalCableLength.toFixed(2)],
    ['Connected load (W)', systemsReport.electrical.connectedLoad.toFixed(0)],
    [
      'Est. consumption (kWh/day)',
      systemsReport.electrical.estimatedConsumptionKwhPerDay.toFixed(2),
    ],
    ['Valves', String(systemsReport.plumbing.fittingCounts.valve)],
    ['Pumps', String(systemsReport.plumbing.fittingCounts.pump)],
    ['Tanks', String(systemsReport.plumbing.fittingCounts.tank)],
    ['Tees', String(systemsReport.plumbing.fittingCounts.tee)],
    ['Elbows', String(systemsReport.plumbing.fittingCounts.elbow)],
    ...systemsReport.electrical.byCircuit.map((row) => [
      `Circuit ${row.group} (W)`,
      row.load.toFixed(0),
    ]),
  ]

  autoTable(doc, {
    startY: y,
    head: [['Metric', 'Value']],
    body: systemsBody,
    theme: 'striped',
    styles: { fontSize: 8 },
  })

  const blob = doc.output('blob')
  downloadBlob(blob, `${projectName.replace(/\s+/g, '_')}_report.pdf`)
}
