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
  return [
    createFurnitureCatalog(),
    createStructuralCatalog(),
    createPlumbingCatalog(),
    createElectricalCatalog(),
  ]
}

export function createPlumbingCatalog(): Catalog {
  return {
    id: nanoid(),
    name: 'Generic Plumbing',
    type: 'Plumbing',
    items: [
      {
        id: nanoid(),
        name: 'Copper Pipe 50mm',
        properties: { diameter: 0.05, length: 1 },
        cost: 12,
        manufacturer: 'Generic',
      },
      {
        id: nanoid(),
        name: 'Ball Valve 15mm',
        properties: { diameter: 0.015 },
        cost: 18,
        manufacturer: 'Generic',
      },
      {
        id: nanoid(),
        name: 'Circulation Pump',
        properties: { power: 0.5 },
        cost: 240,
        manufacturer: 'Generic',
      },
      {
        id: nanoid(),
        name: 'Water Tank 500L',
        properties: { capacity: 500 },
        cost: 380,
        manufacturer: 'Generic',
      },
    ],
  }
}

export function createElectricalCatalog(): Catalog {
  return {
    id: nanoid(),
    name: 'Generic Electrical',
    type: 'Electrical',
    items: [
      {
        id: nanoid(),
        name: 'Cable 2.5mm²',
        properties: { diameter: 0.02 },
        cost: 1.5,
        manufacturer: 'Generic',
      },
      {
        id: nanoid(),
        name: 'Distribution Panel',
        properties: { circuits: 12 },
        cost: 420,
        manufacturer: 'Generic',
      },
      {
        id: nanoid(),
        name: 'LED Downlight 60W',
        properties: { load: 60 },
        cost: 35,
        manufacturer: 'Generic',
      },
      {
        id: nanoid(),
        name: 'Duplex Outlet',
        properties: { load: 0 },
        cost: 8,
        manufacturer: 'Generic',
      },
    ],
  }
}
