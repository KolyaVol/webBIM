import { nanoid } from 'nanoid'
import type { ObjectFamily } from '@/types/family'

export function createColumnFamily(): ObjectFamily {
  return {
    id: nanoid(),
    name: 'Column',
    parameters: [
      { name: 'width', label: 'Width', value: 0.4, min: 0.05 },
      { name: 'depth', label: 'Depth', value: 0.4, min: 0.05 },
      { name: 'height', label: 'Height', value: 3, min: 0.1 },
    ],
    primitives: [
      {
        shape: 'box',
        size: { x: { param: 'width' }, y: { param: 'height' }, z: { param: 'depth' } },
        position: { x: 0, y: { param: 'height', scale: 0.5 }, z: 0 },
        materialSlot: 0,
      },
    ],
  }
}

export function createTableFamily(): ObjectFamily {
  const legInset = 0.08
  return {
    id: nanoid(),
    name: 'Table',
    parameters: [
      { name: 'width', label: 'Width', value: 1.4, min: 0.3 },
      { name: 'depth', label: 'Depth', value: 0.8, min: 0.3 },
      { name: 'height', label: 'Height', value: 0.75, min: 0.2 },
      { name: 'topThickness', label: 'Top Thickness', value: 0.04, min: 0.01 },
      { name: 'legSize', label: 'Leg Size', value: 0.06, min: 0.02 },
    ],
    primitives: [
      {
        shape: 'box',
        size: { x: { param: 'width' }, y: { param: 'topThickness' }, z: { param: 'depth' } },
        position: {
          x: 0,
          y: { param: 'height', offset: -0.02 },
          z: 0,
        },
        materialSlot: 0,
      },
      ...legPrimitive('width', -1, 'depth', -1, legInset),
      ...legPrimitive('width', 1, 'depth', -1, legInset),
      ...legPrimitive('width', -1, 'depth', 1, legInset),
      ...legPrimitive('width', 1, 'depth', 1, legInset),
    ],
  }
}

function legPrimitive(
  widthParam: string,
  signX: number,
  depthParam: string,
  signZ: number,
  inset: number,
): ObjectFamily['primitives'] {
  return [
    {
      shape: 'box',
      size: { x: { param: 'legSize' }, y: { param: 'height' }, z: { param: 'legSize' } },
      position: {
        x: { param: widthParam, scale: (signX * 0.5), offset: -signX * inset },
        y: { param: 'height', scale: 0.5 },
        z: { param: depthParam, scale: (signZ * 0.5), offset: -signZ * inset },
      },
      materialSlot: 0,
    },
  ]
}

export function createDefaultFamilies(): Record<string, ObjectFamily> {
  const families = [createColumnFamily(), createTableFamily()]
  return Object.fromEntries(families.map((f) => [f.id, f]))
}
