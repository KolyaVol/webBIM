import { useProjectStore } from '@/state/projectStore'
import { importCatalogFile } from '@/core/catalog/importCatalog'

export function CatalogPanel() {
  const catalogs = useProjectStore((s) => s.project.catalogs)
  const addCatalog = useProjectStore((s) => s.addCatalog)
  const addFamily = useProjectStore((s) => s.addFamily)
  const importMaterial = useProjectStore((s) => s.importMaterial)
  const setPlacementFamily = useProjectStore((s) => s.setPlacementFamily)

  const handleImport = async () => {
    try {
      const catalog = await importCatalogFile()
      addCatalog(catalog)
      for (const item of catalog.items) {
        if (item.family) addFamily(item.family)
        if (item.material) importMaterial(item.material)
      }
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        className="w-full rounded bg-slate-700 px-2 py-1.5 text-xs hover:bg-slate-600"
        onClick={handleImport}
      >
        Import Catalog
      </button>
      {catalogs.map((catalog) => (
        <div key={catalog.id} className="rounded border border-slate-700 p-2">
          <div className="mb-1 text-xs font-medium text-slate-300">
            {catalog.name}
            <span className="ml-2 text-slate-500">{catalog.type}</span>
          </div>
          <ul className="space-y-0.5">
            {catalog.items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="w-full rounded px-2 py-0.5 text-left text-xs text-slate-400 hover:bg-slate-800"
                  onClick={() => {
                    if (item.family) {
                      addFamily(item.family)
                      setPlacementFamily(item.family.id)
                    }
                    if (item.material) importMaterial(item.material)
                  }}
                >
                  {item.name}
                  {item.cost > 0 && <span className="ml-2 text-slate-500">${item.cost}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {catalogs.length === 0 && (
        <p className="text-xs text-slate-500">No catalogs loaded.</p>
      )}
    </div>
  )
}
