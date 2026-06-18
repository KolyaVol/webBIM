import { create } from 'zustand'
import type { BimObject, ToolType } from '@/types/bim'
import type { Material } from '@/types/material'
import type { Project } from '@/types/project'
import { createCustomMaterial } from '@/core/materials/defaultCatalog'
import { createEmptyProject } from '@/core/objectFactory'

type ProjectState = {
  project: Project
  activeLevelId: string
  selectedIds: string[]
  activeTool: ToolType
  autosaveStatus: 'idle' | 'saving' | 'saved'
  newProject: (name?: string) => void
  loadProject: (project: Project) => void
  setActiveLevel: (levelId: string) => void
  setTool: (tool: ToolType) => void
  select: (ids: string[], additive?: boolean) => void
  clearSelection: () => void
  addObject: (object: BimObject) => void
  updateObject: (id: string, patch: Partial<BimObject>) => void
  removeObject: (id: string) => void
  assignMaterial: (objectIds: string[], materialId: string) => void
  addMaterial: (name: string, color: string) => Material
  updateMaterial: (id: string, patch: Partial<Material>) => void
  setAutosaveStatus: (status: 'idle' | 'saving' | 'saved') => void
}

const initialProject = createEmptyProject()

export const useProjectStore = create<ProjectState>((set, get) => ({
  project: initialProject,
  activeLevelId: initialProject.levels[0].id,
  selectedIds: [],
  activeTool: 'select',
  autosaveStatus: 'idle',

  newProject: (name) => {
    const project = createEmptyProject(name)
    set({
      project,
      activeLevelId: project.levels[0].id,
      selectedIds: [],
      activeTool: 'select',
    })
  },

  loadProject: (project) => {
    set({
      project,
      activeLevelId: project.levels[0]?.id ?? '',
      selectedIds: [],
    })
  },

  setActiveLevel: (levelId) => set({ activeLevelId: levelId }),

  setTool: (tool) => set({ activeTool: tool, selectedIds: tool === 'select' ? get().selectedIds : [] }),

  select: (ids, additive = false) => {
    set((state) => ({
      selectedIds: additive
        ? [...new Set([...state.selectedIds, ...ids])]
        : ids,
    }))
  },

  clearSelection: () => set({ selectedIds: [] }),

  addObject: (object) => {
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
    set((state) => {
      const objects = { ...state.project.objects }
      delete objects[id]
      const cleaned = Object.fromEntries(
        Object.entries(objects).map(([oid, obj]) => {
          if (obj.category === 'Window' || obj.category === 'Door') {
            if (obj.hostId === id) return null
          }
          return [oid, obj]
        }).filter(Boolean) as [string, BimObject][],
      )
      return {
        project: { ...state.project, objects: cleaned },
        selectedIds: state.selectedIds.filter((sid) => sid !== id),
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
