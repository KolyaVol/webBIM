import { describe, expect, it } from 'vitest'
import { parseCatalog } from './importCatalog'

describe('parseCatalog', () => {
  it('parses a valid catalog json', () => {
    const json = JSON.stringify({
      name: 'Test Catalog',
      type: 'Furniture',
      items: [
        {
          name: 'Chair',
          cost: 50,
          manufacturer: 'Acme',
          family: {
            name: 'Chair',
            parameters: [{ name: 'height', label: 'Height', value: 1 }],
            primitives: [
              {
                shape: 'box',
                size: { x: 0.5, y: { param: 'height' }, z: 0.5 },
                position: { x: 0, y: 0.5, z: 0 },
                materialSlot: 0,
              },
            ],
          },
        },
      ],
    })

    const catalog = parseCatalog(json)
    expect(catalog.name).toBe('Test Catalog')
    expect(catalog.type).toBe('Furniture')
    expect(catalog.items).toHaveLength(1)
    expect(catalog.items[0].family?.name).toBe('Chair')
  })

  it('throws on invalid catalog', () => {
    expect(() => parseCatalog('{}')).toThrow()
    expect(() => parseCatalog(JSON.stringify({ name: 'Empty', items: [] }))).toThrow()
  })
})
