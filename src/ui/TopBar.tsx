import { useProjectStore } from '@/state/projectStore'
import { downloadProject, uploadProject } from '@/io/fileIo'

export function TopBar() {
  const project = useProjectStore((s) => s.project)
  const autosaveStatus = useProjectStore((s) => s.autosaveStatus)
  const newProject = useProjectStore((s) => s.newProject)
  const loadProject = useProjectStore((s) => s.loadProject)

  return (
    <header className="flex h-12 items-center justify-between border-b border-slate-700 bg-slate-900 px-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-white">WebBIM</span>
        <span className="text-xs text-slate-400">{project.name}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500">
          {autosaveStatus === 'saving' && 'Saving...'}
          {autosaveStatus === 'saved' && 'Saved'}
        </span>
        <button
          type="button"
          className="rounded bg-slate-800 px-3 py-1 text-xs hover:bg-slate-700"
          onClick={() => newProject()}
        >
          New
        </button>
        <button
          type="button"
          className="rounded bg-slate-800 px-3 py-1 text-xs hover:bg-slate-700"
          onClick={() => downloadProject(project)}
        >
          Save
        </button>
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1 text-xs hover:bg-blue-500"
          onClick={async () => {
            try {
              const loaded = await uploadProject()
              loadProject(loaded)
            } catch {
              /* ignore */
            }
          }}
        >
          Load
        </button>
      </div>
    </header>
  )
}
