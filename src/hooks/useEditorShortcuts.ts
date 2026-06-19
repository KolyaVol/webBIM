import { useEffect } from 'react'
import { useProjectStore } from '@/state/projectStore'
import { shouldUseDraftZKeyboard } from '@/tools/createTools'
import { isEditableElement, isModKey } from '@/utils/shortcuts'

export function useEditorShortcuts(): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableElement(e.target)) return

      const state = useProjectStore.getState()
      const {
        deleteSelection,
        copySelection,
        pasteClipboard,
        undo,
        redo,
        clearSelection,
        activeTool,
        placementFamilyId,
        placementFixture,
      } = state

      if (e.key === 'Escape') {
        e.preventDefault()
        clearSelection()
        return
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (shouldUseDraftZKeyboard(activeTool, placementFamilyId, placementFixture)) return
        e.preventDefault()
        deleteSelection()
        return
      }

      if (!isModKey(e)) return

      const key = e.key.toLowerCase()

      if (key === 'c') {
        e.preventDefault()
        copySelection()
        return
      }

      if (key === 'v') {
        e.preventDefault()
        pasteClipboard()
        return
      }

      if (key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
        return
      }

      if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault()
        redo()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
