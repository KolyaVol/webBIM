import type { Material } from './material'
import type { ObjectFamily } from './family'

export type CatalogType = 'Materials' | 'Furniture' | 'Plumbing' | 'Electrical' | 'Structural'

export const CATALOG_TYPES: CatalogType[] = [
  'Materials',
  'Furniture',
  'Plumbing',
  'Electrical',
  'Structural',
]

export type CatalogItem = {
  id: string
  name: string
  properties: Record<string, string | number>
  cost: number
  manufacturer: string
  material?: Material
  family?: ObjectFamily
}

export type Catalog = {
  id: string
  name: string
  type: CatalogType
  items: CatalogItem[]
}
