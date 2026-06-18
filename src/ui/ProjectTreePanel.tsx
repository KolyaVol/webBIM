import { useProjectStore } from '@/state/projectStore'

export function ProjectTreePanel() {
  const project = useProjectStore((s) => s.project)
  const activeLevelId = useProjectStore((s) => s.activeLevelId)
  const selectedIds = useProjectStore((s) => s.selectedIds)
  const select = useProjectStore((s) => s.select)
  const setActiveLevel = useProjectStore((s) => s.setActiveLevel)

  const objects = Object.values(project.objects).filter((o) => o.levelId === activeLevelId)

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="border-b border-slate-700 px-3 py-2 text-xs font-medium text-slate-400">
        Project Tree
      </div>
      <div className="overflow-y-auto p-2">
        {project.levels.map((level) => (
          <div key={level.id} className="mb-2">
            <button
              type="button"
              className={`w-full rounded px-2 py-1 text-left text-xs ${
                level.id === activeLevelId ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
              onClick={() => setActiveLevel(level.id)}
            >
              {level.name} (el. {level.elevation}m)
            </button>
            {level.id === activeLevelId && (
              <ul className="ml-2 mt-1 space-y-0.5">
                {objects.map((obj) => (
                  <li key={obj.id}>
                    <button
                      type="button"
                      className={`w-full rounded px-2 py-0.5 text-left text-xs ${
                        selectedIds.includes(obj.id)
                          ? 'bg-blue-900/50 text-blue-200'
                          : 'text-slate-400 hover:bg-slate-800'
                      }`}
                      onClick={() => select([obj.id])}
                    >
                      {obj.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
