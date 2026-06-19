import { useState } from 'react'
import { useProjectStore } from '@/state/projectStore'
import { useTerminalStore } from '@/state/terminalStore'
import { downloadProject, uploadProject } from '@/io/fileIo'
import { SettingsPanel } from '@/ui/SettingsPanel'

export function TopBar() {
  const project = useProjectStore((s) => s.project)
  const autosaveStatus = useProjectStore((s) => s.autosaveStatus)
  const newProject = useProjectStore((s) => s.newProject)
  const loadProject = useProjectStore((s) => s.loadProject)
  const terminalOpen = useTerminalStore((s) => s.open)
  const setTerminalOpen = useTerminalStore((s) => s.setOpen)
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <>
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
          {!terminalOpen && (
            <button
              type="button"
              className="rounded bg-slate-800 px-3 py-1 text-xs hover:bg-slate-700"
              onClick={() => setTerminalOpen(true)}
            >
              Terminal
            </button>
          )}
          <button
            type="button"
            className="rounded bg-slate-800 px-3 py-1 text-xs hover:bg-slate-700"
            onClick={() => setSettingsOpen(true)}
          >
            Settings
          </button>
        </div>
      </header>

      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="flex max-h-[80vh] w-80 flex-col overflow-hidden rounded-lg border border-slate-700 bg-slate-900 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-700 px-3 py-2">
              <span className="text-xs font-medium text-slate-300">Project Settings</span>
              <button
                type="button"
                className="rounded px-2 py-0.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
                onClick={() => setSettingsOpen(false)}
              >
                Close
              </button>
            </div>
            <SettingsPanel hideTitle />
          </div>
        </div>
      )}
    </>
  )
}
