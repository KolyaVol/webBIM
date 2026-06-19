import { useEffect, useRef, useState } from 'react'
import { useProjectStore } from '@/state/projectStore'
import { getDefaultDraftPointZ, shouldUseDraftZKeyboard } from '@/tools/createTools'
import { draftZInputDisplay, reduceDraftZInput } from '@/tools/draftPointZInput'
import { TerminalPanel } from '@/ui/TerminalPanel'
import { isEditableElement } from '@/utils/shortcuts'

function fmt(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '—'
  return value.toFixed(2)
}

function CoordinateBar() {
  const activeTool = useProjectStore((s) => s.activeTool)
  const groundCursor = useProjectStore((s) => s.groundCursor)
  const draftPointZ = useProjectStore((s) => s.draftPointZ)
  const setDraftPointZ = useProjectStore((s) => s.setDraftPointZ)
  const placementFamilyId = useProjectStore((s) => s.placementFamilyId)
  const placementFixture = useProjectStore((s) => s.placementFixture)
  const activeLevelId = useProjectStore((s) => s.activeLevelId)
  const [zInputText, setZInputText] = useState<string | null>(null)
  const zInputTextRef = useRef(zInputText)
  const draftPointZRef = useRef(draftPointZ)

  zInputTextRef.current = zInputText
  draftPointZRef.current = draftPointZ

  const level = useProjectStore((s) => s.project.levels.find((l) => l.id === s.activeLevelId))
  const levelElevation = level?.elevation ?? 0

  const showZ = shouldUseDraftZKeyboard(activeTool, placementFamilyId, placementFixture)

  useEffect(() => {
    if (!showZ) {
      setZInputText(null)
      return
    }
    const { project: p } = useProjectStore.getState()
    setDraftPointZ(getDefaultDraftPointZ(activeTool, p.objects, activeLevelId, levelElevation))
    setZInputText(null)
  }, [activeTool, activeLevelId, levelElevation, showZ, placementFamilyId, placementFixture, setDraftPointZ])

  useEffect(() => {
    if (!showZ) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableElement(e.target) && e.target !== document.body) return
      if (e.metaKey || e.ctrlKey || e.altKey) return

      const result = reduceDraftZInput(
        zInputTextRef.current,
        draftPointZRef.current,
        e.key,
      )
      if (!result) return

      e.preventDefault()
      setZInputText(result.text)
      setDraftPointZ(result.z)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showZ, setDraftPointZ])

  const x = groundCursor?.x ?? null
  const y = groundCursor?.z ?? null
  const zDisplay = draftZInputDisplay(zInputText, draftPointZ)

  return (
    <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap rounded border border-slate-700/60 bg-black/75 px-3 py-1.5 font-mono text-[11px] text-emerald-400/90 backdrop-blur-sm">
      <span className="text-slate-500">&gt;</span>
      <span>
        X <span className="text-slate-200">{fmt(x)}</span>
      </span>
      <span>
        Y <span className="text-slate-200">{fmt(y)}</span>
      </span>
      {showZ ? (
        <label className="flex items-center gap-1.5">
          Z
          <input
            type="text"
            inputMode="decimal"
            className="w-20 border-b border-emerald-600/40 bg-transparent px-0.5 text-slate-100 outline-none focus:border-emerald-400"
            value={zDisplay}
            onChange={(e) => {
              const raw = e.target.value
              setZInputText(raw)
              const parsed = parseFloat(raw)
              if (!Number.isNaN(parsed)) setDraftPointZ(parsed)
            }}
            onKeyDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          />
        </label>
      ) : (
        <span className="text-slate-600">Z —</span>
      )}
    </div>
  )
}

export function CoordinateTerminal() {
  return (
    <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-col gap-1">
      <div className="pointer-events-auto">
        <CoordinateBar />
      </div>
      <div className="pointer-events-auto">
        <TerminalPanel />
      </div>
    </div>
  )
}
