import type { BimObject } from './bim'
import type { Material } from './material'
import type { ObjectFamily } from './family'
import type { Catalog } from './catalog'

export const SCHEMA_VERSION = 2

export type Level = {
  id: string
  name: string
  elevation: number
}

export type ProjectSettings = {
  gridSize: number
  snapToGrid: boolean
}

export type Project = {
  schemaVersion: number
  id: string
  name: string
  levels: Level[]
  objects: Record<string, BimObject>
  materials: Record<string, Material>
  families: Record<string, ObjectFamily>
  catalogs: Catalog[]
  settings: ProjectSettings
}
