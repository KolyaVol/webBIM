import { useEffect } from 'react'
import { Viewport } from '@/scene/Viewport'
import { TopBar } from '@/ui/TopBar'
import { Toolbar } from '@/ui/Toolbar'
import { ProjectTreePanel } from '@/ui/ProjectTreePanel'
import { PropertiesPanel } from '@/ui/PropertiesPanel'
import { MaterialsPanel } from '@/ui/MaterialsPanel'
import { initAutosave, restoreAutosave } from '@/io/autosave'
import { useEditorShortcuts } from '@/hooks/useEditorShortcuts'

export default function App() {
  useEditorShortcuts()

  useEffect(() => {
    restoreAutosave()
    return initAutosave()
  }, [])

  return (
    <div className="flex h-full flex-col">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <aside className="flex w-36 shrink-0 flex-col border-r border-slate-700 bg-slate-900">
          <Toolbar />
        </aside>
        <main className="flex-1">
          <Viewport />
        </main>
        <aside className="flex w-64 shrink-0 flex-col border-l border-slate-700 bg-slate-900">
          <ProjectTreePanel />
          <PropertiesPanel />
          <MaterialsPanel />
        </aside>
      </div>
    </div>
  )
}
