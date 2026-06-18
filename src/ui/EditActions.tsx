import { useCallback } from 'react'
import { useProjectStore } from '@/state/projectStore'
import { formatShortcut } from '@/utils/shortcuts'

function ActionButton({
  label,
  shortcut,
  disabled,
  onClick,
}: {
  label: string
  shortcut: string
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className="flex items-center justify-between rounded px-2 py-1.5 text-left text-xs disabled:cursor-not-allowed disabled:opacity-40 bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:hover:bg-slate-800"
      onClick={onClick}
      title={`${label} (${formatShortcut(shortcut)})`}
    >
      <span>{label}</span>
      <span className="text-[10px] text-slate-500">{formatShortcut(shortcut)}</span>
    </button>
  )
}

export function EditActions() {
  const selectedIds = useProjectStore((s) => s.selectedIds)
  const objects = useProjectStore((s) => s.project.objects)
  const historyPast = useProjectStore((s) => s.historyPast)
  const historyFuture = useProjectStore((s) => s.historyFuture)
  const clipboard = useProjectStore((s) => s.clipboard)
  const deleteSelection = useProjectStore((s) => s.deleteSelection)
  const copySelection = useProjectStore((s) => s.copySelection)
  const pasteClipboard = useProjectStore((s) => s.pasteClipboard)
  const undo = useProjectStore((s) => s.undo)
  const redo = useProjectStore((s) => s.redo)

  const handleDelete = useCallback(() => deleteSelection(), [deleteSelection])
  const handleCopy = useCallback(() => copySelection(), [copySelection])
  const handlePaste = useCallback(() => pasteClipboard(), [pasteClipboard])
  const handleUndo = useCallback(() => undo(), [undo])
  const handleRedo = useCallback(() => redo(), [redo])

  const allSelectedLocked =
    selectedIds.length > 0 && selectedIds.every((id) => objects[id]?.locked)

  return (
    <div className="flex flex-col gap-1 border-b border-slate-700 p-2">
      <div className="px-1 text-[10px] font-medium uppercase tracking-wide text-slate-500">
        Edit
      </div>
      <ActionButton
        label="Delete"
        shortcut="del"
        disabled={selectedIds.length === 0 || allSelectedLocked}
        onClick={handleDelete}
      />
      <ActionButton
        label="Copy"
        shortcut="mod+c"
        disabled={selectedIds.length === 0}
        onClick={handleCopy}
      />
      <ActionButton
        label="Paste"
        shortcut="mod+v"
        disabled={clipboard.length === 0}
        onClick={handlePaste}
      />
      <ActionButton
        label="Undo"
        shortcut="mod+z"
        disabled={historyPast.length === 0}
        onClick={handleUndo}
      />
      <ActionButton
        label="Redo"
        shortcut="mod+shift+z"
        disabled={historyFuture.length === 0}
        onClick={handleRedo}
      />
    </div>
  )
}
