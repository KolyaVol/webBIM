import { useState } from 'react'
import { ProjectTreePanel } from '@/ui/ProjectTreePanel'
import { PropertiesPanel } from '@/ui/PropertiesPanel'
import { MaterialsPanel } from '@/ui/MaterialsPanel'
import { FamiliesPanel } from '@/ui/FamiliesPanel'
import { CatalogPanel } from '@/ui/CatalogPanel'
import { QuantitiesPanel } from '@/ui/QuantitiesPanel'
import { SystemsPanel } from '@/ui/SystemsPanel'

type Tab = 'tree' | 'properties' | 'materials' | 'families' | 'catalogs' | 'systems' | 'quantities'

const tabs: { id: Tab; label: string }[] = [
  { id: 'tree', label: 'Tree' },
  { id: 'properties', label: 'Props' },
  { id: 'materials', label: 'Mats' },
  { id: 'families', label: 'Families' },
  { id: 'catalogs', label: 'Catalog' },
  { id: 'systems', label: 'Systems' },
  { id: 'quantities', label: 'Reports' },
]

export function RightSidebar() {
  const [tab, setTab] = useState<Tab>('tree')

  return (
    <aside className="flex w-72 shrink-0 flex-col border-l border-slate-700 bg-slate-900">
      <div className="flex shrink-0 border-b border-slate-700">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`flex-1 px-1 py-2 text-[10px] ${
              tab === t.id
                ? 'border-b-2 border-blue-500 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="flex flex-1 flex-col overflow-hidden">
        {tab === 'tree' && <ProjectTreePanel />}
        {tab === 'properties' && <PropertiesPanel />}
        {tab === 'materials' && <MaterialsPanel />}
        {tab === 'families' && (
          <div className="flex-1 overflow-y-auto p-3">
            <FamiliesPanel />
          </div>
        )}
        {tab === 'catalogs' && (
          <div className="flex-1 overflow-y-auto p-3">
            <CatalogPanel />
          </div>
        )}
        {tab === 'systems' && (
          <div className="flex-1 overflow-y-auto p-3">
            <SystemsPanel />
          </div>
        )}
        {tab === 'quantities' && (
          <div className="flex-1 overflow-y-auto p-3">
            <QuantitiesPanel />
          </div>
        )}
      </div>
    </aside>
  )
}
