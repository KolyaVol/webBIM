import { create } from 'zustand'
import type { BimObject, PlacementFixture, ToolType, Vec2, Vec3 } from '@/types/bim'
import type { Material } from '@/types/material'
import type { ObjectFamily } from '@/types/family'
import type { Catalog } from '@/types/catalog'
import type { Project, ProjectSettings } from '@/types/project'
import { cloneObjectsForPaste } from '@/core/clipboard'
import { createCustomMaterial } from '@/core/materials/defaultCatalog'
import { createEmptyProject } from '@/core/objectFactory'
import { isObjectLocked } from '@/core/objectLock'
import {
  describePatchAction,
  lockedModifyMessage,
  lockedSkippedDetail,
  lockedSkippedMessage,
  objectDetail,
} from '@/core/terminalMessages'
import { useTerminalStore } from '@/state/terminalStore'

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

type ToolDraftSnap = {
  wallId: string
  offset: number
  projected: Vec2
}

type MarqueeRect = {
  x1: number
  y1: number
  x2: number
  y2: number
}

type ProjectState = {
  project: Project
  activeLevelId: string
  selectedIds: string[]
  activeTool: ToolType
  placementFamilyId: string | null
  placementFixture: PlacementFixture | null
  toolDraftPoints: Vec2[]
  roofDraftCorners: Vec3[]
  draftPointZ: number
  groundCursor: Vec2 | null
  toolDraftCursor: Vec2 | null
  toolDraftSnap: ToolDraftSnap | null
  autosaveStatus: 'idle' | 'saving' | 'saved'
  historyPast: EditorSnapshot[]
  historyFuture: EditorSnapshot[]
  clipboard: BimObject[]
  marqueeRect: MarqueeRect | null
  newProject: (name?: string) => void
  loadProject: (project: Project) => void
  setActiveLevel: (levelId: string) => void
  setTool: (tool: ToolType) => void
  setPlacementFamily: (familyId: string | null) => void
  setPlacementFixture: (fixture: PlacementFixture | null) => void
  setToolDraftPoints: (points: Vec2[]) => void
  setRoofDraftCorners: (corners: Vec3[]) => void
  setDraftPointZ: (z: number) => void
  setGroundCursor: (cursor: Vec2 | null) => void
  setToolDraftCursor: (cursor: Vec2 | null, snap?: ToolDraftSnap | null) => void
  clearToolDraft: () => void
  addFamily: (family: ObjectFamily) => void
  updateFamily: (id: string, patch: Partial<ObjectFamily>) => void
  addCatalog: (catalog: Catalog) => void
  importMaterial: (material: Material) => Material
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
  updateProjectSettings: (patch: Partial<ProjectSettings>) => void
  toggleObjectLock: (id: string) => void
  setObjectsLocked: (ids: string[], locked: boolean) => void
  setMarqueeRect: (rect: MarqueeRect | null) => void
}

const initialProject = createEmptyProject()

export const useProjectStore = create<ProjectState>((set, get) => ({
  project: initialProject,
  activeLevelId: initialProject.levels[0].id,
  selectedIds: [],
  activeTool: 'select',
  placementFamilyId: null,
  placementFixture: null,
  toolDraftPoints: [],
  roofDraftCorners: [],
  draftPointZ: 0,
  groundCursor: null,
  toolDraftCursor: null,
  toolDraftSnap: null,
  autosaveStatus: 'idle',
  historyPast: [],
  historyFuture: [],
  clipboard: [],
  marqueeRect: null,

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
      placementFamilyId: null,
      placementFixture: null,
      toolDraftPoints: [],
      toolDraftCursor: null,
      toolDraftSnap: null,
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
      placementFamilyId: null,
      placementFixture: null,
      toolDraftPoints: [],
      toolDraftCursor: null,
      toolDraftSnap: null,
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
      placementFamilyId: tool === 'family' ? get().placementFamilyId : null,
      placementFixture: tool === 'fixture' ? get().placementFixture : null,
      toolDraftPoints: [],
      roofDraftCorners: [],
      toolDraftCursor: null,
      toolDraftSnap: null,
    }),

  setPlacementFamily: (familyId) =>
    set({
      placementFamilyId: familyId,
      placementFixture: null,
      activeTool: familyId ? 'family' : 'select',
      selectedIds: [],
      toolDraftPoints: [],
      roofDraftCorners: [],
      toolDraftCursor: null,
      toolDraftSnap: null,
    }),

  setPlacementFixture: (fixture) =>
    set({
      placementFixture: fixture,
      placementFamilyId: null,
      activeTool: fixture ? 'fixture' : 'select',
      selectedIds: [],
      toolDraftPoints: [],
      roofDraftCorners: [],
      toolDraftCursor: null,
      toolDraftSnap: null,
    }),

  setToolDraftPoints: (points) => set({ toolDraftPoints: points }),

  setRoofDraftCorners: (corners) => set({ roofDraftCorners: corners }),

  setDraftPointZ: (z) => set({ draftPointZ: z }),

  setGroundCursor: (cursor) => set({ groundCursor: cursor }),

  setToolDraftCursor: (cursor, snap = null) =>
    set({ toolDraftCursor: cursor, toolDraftSnap: snap }),

  clearToolDraft: () =>
    set({
      toolDraftPoints: [],
      roofDraftCorners: [],
      toolDraftCursor: null,
      toolDraftSnap: null,
    }),

  addFamily: (family) => {
    set((state) => ({
      project: {
        ...state.project,
        families: { ...state.project.families, [family.id]: family },
      },
    }))
  },

  updateFamily: (id, patch) => {
    set((state) => {
      const existing = state.project.families[id]
      if (!existing) return state
      return {
        project: {
          ...state.project,
          families: { ...state.project.families, [id]: { ...existing, ...patch } },
        },
      }
    })
  },

  addCatalog: (catalog) => {
    set((state) => ({
      project: { ...state.project, catalogs: [...state.project.catalogs, catalog] },
    }))
  },

  importMaterial: (material) => {
    set((state) => ({
      project: {
        ...state.project,
        materials: { ...state.project.materials, [material.id]: material },
      },
    }))
    return material
  },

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
    const existing = get().project.objects[id]
    if (!existing) return
    if (isObjectLocked(existing)) {
      const keys = Object.keys(patch)
      if (keys.length !== 1 || keys[0] !== 'locked') {
        const action = describePatchAction(patch)
        useTerminalStore.getState().pushWarn(
          lockedModifyMessage(existing, action),
          objectDetail(existing),
        )
        return
      }
    }
    set((state) => ({
      project: {
        ...state.project,
        objects: {
          ...state.project.objects,
          [id]: { ...existing, ...patch } as BimObject,
        },
      },
    }))
  },

  removeObject: (id) => {
    const existing = get().project.objects[id]
    if (!existing) return
    if (isObjectLocked(existing)) {
      useTerminalStore.getState().pushWarn(
        lockedModifyMessage(existing, 'delete'),
        objectDetail(existing),
      )
      return
    }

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
    const { selectedIds, project } = get()
    const locked = selectedIds
      .map((id) => project.objects[id])
      .filter((obj): obj is BimObject => !!obj && isObjectLocked(obj))
    const deletable = selectedIds.filter((id) => !isObjectLocked(project.objects[id]))

    if (deletable.length === 0) {
      for (const obj of locked) {
        useTerminalStore.getState().pushWarn(
          lockedModifyMessage(obj, 'delete'),
          objectDetail(obj),
        )
      }
      return
    }

    if (locked.length > 0) {
      useTerminalStore.getState().pushWarn(
        lockedSkippedMessage(locked, 'deleting'),
        lockedSkippedDetail(locked, 'deleted'),
      )
    }

    get().recordHistory()
    set((state) => {
      const removedIds = new Set(deletable)
      const objects = { ...state.project.objects }
      for (const id of removedIds) {
        delete objects[id]
      }
      return {
        project: {
          ...state.project,
          objects: cleanObjectsAfterRemoval(objects, removedIds),
        },
        selectedIds: state.selectedIds.filter((id) => !removedIds.has(id)),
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
    const locked = objectIds
      .map((id) => get().project.objects[id])
      .filter((obj): obj is BimObject => !!obj && isObjectLocked(obj))

    set((state) => {
      const objects = { ...state.project.objects }
      for (const id of objectIds) {
        const obj = objects[id]
        if (obj && !isObjectLocked(obj)) {
          objects[id] = { ...obj, materialIds: [materialId] }
        }
      }
      return { project: { ...state.project, objects } }
    })

    if (locked.length > 0) {
      useTerminalStore.getState().pushWarn(
        lockedSkippedMessage(locked, 'assigning material'),
        lockedSkippedDetail(locked, 'updated'),
      )
    }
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

  updateProjectSettings: (patch) => {
    get().recordHistory()
    set((state) => ({
      project: {
        ...state.project,
        settings: { ...state.project.settings, ...patch },
      },
    }))
  },

  toggleObjectLock: (id) => {
    const obj = get().project.objects[id]
    if (!obj) return
    get().recordHistory()
    set((state) => ({
      project: {
        ...state.project,
        objects: {
          ...state.project.objects,
          [id]: { ...obj, locked: !obj.locked },
        },
      },
    }))
  },

  setObjectsLocked: (ids, locked) => {
    if (ids.length === 0) return
    get().recordHistory()
    set((state) => {
      const objects = { ...state.project.objects }
      for (const id of ids) {
        const obj = objects[id]
        if (obj) objects[id] = { ...obj, locked }
      }
      return { project: { ...state.project, objects } }
    })
  },

  setMarqueeRect: (rect) => set({ marqueeRect: rect }),
}))
