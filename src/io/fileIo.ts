import { deserializeProject, serializeProject } from './serialize'
import type { Project } from '@/types/project'

export function downloadProject(project: Project): void {
  const json = serializeProject(project)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${project.name.replace(/\s+/g, '_')}.bimproj.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function uploadProject(): Promise<Project> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,.bimproj.json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) {
        reject(new Error('No file selected'))
        return
      }
      try {
        const text = await file.text()
        resolve(deserializeProject(text))
      } catch (e) {
        reject(e)
      }
    }
    input.click()
  })
}
