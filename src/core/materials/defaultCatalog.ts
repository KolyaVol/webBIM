import { nanoid } from 'nanoid'
import type { Material } from '@/types/material'

function mat(
  name: string,
  color: string,
  density: number,
  cost: number,
  thermalConductivity: number,
  fireRating: string,
  opacity = 1,
): Material {
  return {
    id: nanoid(),
    name,
    density,
    cost,
    thermalConductivity,
    fireRating,
    color,
    opacity,
  }
}

export function createDefaultMaterials(): Record<string, Material> {
  const items = [
    mat('Concrete', '#9ca3af', 2400, 120, 1.4, 'A1'),
    mat('Brick', '#b45309', 1800, 80, 0.8, 'A1'),
    mat('Wood', '#92400e', 600, 200, 0.13, 'D'),
    mat('Steel', '#64748b', 7850, 500, 50, 'A1'),
    mat('Glass', '#93c5fd', 2500, 150, 1.0, 'A1', 0.4),
    mat('Insulation', '#fde68a', 30, 25, 0.04, 'E'),
  ]
  return Object.fromEntries(items.map((m) => [m.id, m]))
}

export function createCustomMaterial(name: string, color: string): Material {
  return {
    id: nanoid(),
    name,
    density: 1000,
    cost: 50,
    thermalConductivity: 1,
    fireRating: 'N/A',
    color,
    opacity: 1,
  }
}
