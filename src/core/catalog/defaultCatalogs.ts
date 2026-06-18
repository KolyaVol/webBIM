import { nanoid } from 'nanoid'
import type { Catalog } from '@/types/catalog'
import { createColumnFamily, createTableFamily } from '@/core/families/defaultFamilies'

export function createFurnitureCatalog(): Catalog {
  return {
    id: nanoid(),
    name: 'Generic Furniture',
    type: 'Furniture',
    items: [
      {
        id: nanoid(),
        name: 'Office Table',
        properties: { width: 1.4, depth: 0.8, height: 0.75 },
        cost: 180,
        manufacturer: 'Generic',
        family: createTableFamily(),
      },
    ],
  }
}

export function createStructuralCatalog(): Catalog {
  return {
    id: nanoid(),
    name: 'Structural Columns',
    type: 'Structural',
    items: [
      {
        id: nanoid(),
        name: 'Concrete Column 400x400',
        properties: { width: 0.4, depth: 0.4, height: 3 },
        cost: 320,
        manufacturer: 'Generic',
        family: createColumnFamily(),
      },
    ],
  }
}

export function createDefaultCatalogs(): Catalog[] {
  return [createFurnitureCatalog(), createStructuralCatalog()]
}
