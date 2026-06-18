import { create } from 'zustand'
import type { BimObject, ToolType } from '@/types/bim'
import type { Material } from '@/types/material'
import type { Project } from '@/types/project'
import { cloneObjectsForPaste } from '@/core/clipboard'
import { createCustomMaterial } from '@/core/materials/defaultCatalog'
import { createEmptyProject } from '@/core/objectFactory'

type EditorSnapshot = {
  project: Project
  selectedIds: string[]
}

const MAX_HISTORY = 50

function cloneProject(project: Project): Project {
  return JSON.parse(JSON.stringify(project)) as Project
}

function cleanObjectsAfterRemoval(
  objects: Record<string, BimObject>,
  removedIds: Set<string>,
): Record<string, BimObject> {
  return Object.fromEntries(
    Object.entries(objects)
      .map(([oid, obj]) => {
        if (obj.category === 'Window' || obj.category === 'Door') {
          if (removedIds.has(obj.hostId)) return null
        }
        return [oid, obj]
      })
      .filter(Boolean) as [string, BimObject][],
  )
}

type ProjectState = {
  project: Project
  activeLevelId: string
  selectedIds: string[]
  activeTool: ToolType
  autosaveStatus: 'idle' | 'saving' | 'saved'
  historyPast: EditorSnapshot[]
  historyFuture: EditorSnapshot[]
  clipboard: BimObject[]
  newProject: (name?: string) => void
  loadProject: (project: Project) => void
  setActiveLevel: (levelId: string) => void
  setTool: (tool: ToolType) => void
  select: (ids: string[], additive?: boolean) => void
  clearSelection: () => void
  addObject: (object: BimObject) => void
  updateObject: (id: string, patch: Partial<BimObject>) => void
  removeObject: (id: string) => void
  deleteSelection: () => void
  copySelection: () => void
  pasteClipboard: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  assignMaterial: (objectIds: string[], materialId: string) => void
  addMaterial: (name: string, color: string) => Material
  updateMaterial: (id: string, patch: Partial<Material>) => void
  setAutosaveStatus: (status: 'idle' | 'saving' | 'saved') => void
  recordHistory: () => void
}

const initialProject = createEmptyProject()

export const useProjectStore = create<ProjectState>((set, get) => ({
  project: initialProject,
  activeLevelId: initialProject.levels[0].id,
  selectedIds: [],
  activeTool: 'select',
  autosaveStatus: 'idle',
  historyPast: [],
  historyFuture: [],
  clipboard: [],

  recordHistory: () => {
    set((state) => ({
      historyPast: [
        ...state.historyPast,
        {
          project: cloneProject(state.project),
          selectedIds: [...state.selectedIds],
        },
      ].slice(-MAX_HISTORY),
      historyFuture: [],
    }))
  },

  canUndo: () => get().historyPast.length > 0,
  canRedo: () => get().historyFuture.length > 0,

  undo: () => {
    set((state) => {
      if (state.historyPast.length === 0) return state
      const past = [...state.historyPast]
      const previous = past.pop()!
      const current: EditorSnapshot = {
        project: cloneProject(state.project),
        selectedIds: [...state.selectedIds],
      }
      return {
        historyPast: past,
        historyFuture: [current, ...state.historyFuture],
        project: previous.project,
        selectedIds: previous.selectedIds,
      }
    })
  },

  redo: () => {
    set((state) => {
      if (state.historyFuture.length === 0) return state
      const future = [...state.historyFuture]
      const next = future.shift()!
      const current: EditorSnapshot = {
        project: cloneProject(state.project),
        selectedIds: [...state.selectedIds],
      }
      return {
        historyPast: [...state.historyPast, current].slice(-MAX_HISTORY),
        historyFuture: future,
        project: next.project,
        selectedIds: next.selectedIds,
      }
    })
  },

  newProject: (name) => {
    const project = createEmptyProject(name)
    set({
      project,
      activeLevelId: project.levels[0].id,
      selectedIds: [],
      activeTool: 'select',
      historyPast: [],
      historyFuture: [],
      clipboard: [],
    })
  },

  loadProject: (project) => {
    set({
      project,
      activeLevelId: project.levels[0]?.id ?? '',
      selectedIds: [],
      historyPast: [],
      historyFuture: [],
      clipboard: [],
    })
  },

  setActiveLevel: (levelId) => set({ activeLevelId: levelId }),

  setTool: (tool) =>
    set({
      activeTool: tool,
      selectedIds: tool === 'select' || tool === 'rotate' ? get().selectedIds : [],
    }),

  select: (ids, additive = false) => {
    set((state) => ({
      selectedIds: additive
        ? [...new Set([...state.selectedIds, ...ids])]
        : ids,
    }))
  },

  clearSelection: () => set({ selectedIds: [] }),

  addObject: (object) => {
    get().recordHistory()
    set((state) => ({
      project: {
        ...state.project,
        objects: { ...state.project.objects, [object.id]: object },
      },
    }))
  },

  updateObject: (id, patch) => {
    set((state) => {
      const existing = state.project.objects[id]
      if (!existing) return state
      return {
        project: {
          ...state.project,
          objects: {
            ...state.project.objects,
            [id]: { ...existing, ...patch } as BimObject,
          },
        },
      }
    })
  },

  removeObject: (id) => {
    get().recordHistory()
    set((state) => {
      const removedIds = new Set([id])
      const objects = { ...state.project.objects }
      delete objects[id]
      return {
        project: { ...state.project, objects: cleanObjectsAfterRemoval(objects, removedIds) },
        selectedIds: state.selectedIds.filter((sid) => sid !== id),
      }
    })
  },

  deleteSelection: () => {
    const { selectedIds } = get()
    if (selectedIds.length === 0) return

    get().recordHistory()
    set((state) => {
      const removedIds = new Set(state.selectedIds)
      const objects = { ...state.project.objects }
      for (const id of removedIds) {
        delete objects[id]
      }
      return {
        project: {
          ...state.project,
          objects: cleanObjectsAfterRemoval(objects, removedIds),
        },
        selectedIds: [],
      }
    })
  },

  copySelection: () => {
    const { selectedIds, project } = get()
    if (selectedIds.length === 0) return

    const copied = selectedIds
      .map((id) => project.objects[id])
      .filter(Boolean)
      .map((obj) => cloneProject({ ...project, objects: { [obj.id]: obj } }).objects[obj.id])

    set({ clipboard: copied })
  },

  pasteClipboard: () => {
    const { clipboard, activeLevelId, project } = get()
    if (clipboard.length === 0) return

    const clones = cloneObjectsForPaste(
      clipboard,
      activeLevelId,
      new Set(Object.keys(project.objects)),
    )
    if (clones.length === 0) return

    get().recordHistory()
    set((state) => {
      const objects = { ...state.project.objects }
      for (const obj of clones) {
        objects[obj.id] = obj
      }
      return {
        project: { ...state.project, objects },
        selectedIds: clones.map((obj) => obj.id),
        activeTool: 'select',
      }
    })
  },

  assignMaterial: (objectIds, materialId) => {
    set((state) => {
      const objects = { ...state.project.objects }
      for (const id of objectIds) {
        if (objects[id]) {
          objects[id] = { ...objects[id], materialIds: [materialId] }
        }
      }
      return { project: { ...state.project, objects } }
    })
  },

  addMaterial: (name, color) => {
    const material = createCustomMaterial(name, color)
    set((state) => ({
      project: {
        ...state.project,
        materials: { ...state.project.materials, [material.id]: material },
      },
    }))
    return material
  },

  updateMaterial: (id, patch) => {
    set((state) => {
      const existing = state.project.materials[id]
      if (!existing) return state
      return {
        project: {
          ...state.project,
          materials: {
            ...state.project.materials,
            [id]: { ...existing, ...patch },
          },
        },
      }
    })
  },

  setAutosaveStatus: (status) => set({ autosaveStatus: status }),
}))
