import { deserializeProject, serializeProject } from './serialize'
import { useProjectStore } from '@/state/projectStore'

const STORAGE_KEY = 'webbim_autosave'
let debounceTimer: ReturnType<typeof setTimeout> | null = null

export function restoreAutosave(): boolean {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return false
  try {
    const project = deserializeProject(raw)
    useProjectStore.getState().loadProject(project)
    return true
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return false
  }
}

export function initAutosave(): () => void {
  const unsub = useProjectStore.subscribe((state, prev) => {
    if (state.project === prev.project) return
    useProjectStore.getState().setAutosaveStatus('saving')
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      const { project } = useProjectStore.getState()
      localStorage.setItem(STORAGE_KEY, serializeProject(project))
      useProjectStore.getState().setAutosaveStatus('saved')
      setTimeout(() => useProjectStore.getState().setAutosaveStatus('idle'), 2000)
    }, 800)
  })
  return unsub
}
