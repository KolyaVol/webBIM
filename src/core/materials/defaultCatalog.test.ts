import { describe, expect, it } from 'vitest'
import { createCustomMaterial, createDefaultMaterials } from './defaultCatalog'

describe('createDefaultMaterials', () => {
  it('creates six catalog materials', () => {
    const materials = createDefaultMaterials()
    expect(Object.keys(materials)).toHaveLength(6)
  })

  it('includes expected material names', () => {
    const names = Object.values(createDefaultMaterials()).map((m) => m.name)
    expect(names).toEqual(
      expect.arrayContaining(['Concrete', 'Brick', 'Wood', 'Steel', 'Glass', 'Insulation']),
    )
  })

  it('assigns unique ids', () => {
    const materials = createDefaultMaterials()
    const ids = Object.keys(materials)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('createCustomMaterial', () => {
  it('creates material with provided name and color', () => {
    const material = createCustomMaterial('Custom Paint', '#ff0000')
    expect(material.name).toBe('Custom Paint')
    expect(material.color).toBe('#ff0000')
    expect(material.id).toBeTruthy()
  })
})
