import * as THREE from 'three'
import type {
  ElectricalFixtureSubtype,
  FixtureParams,
  PlumbingFixtureSubtype,
} from '@/types/bim'
import { mergeBufferGeometries } from '@/core/geometry/utils'

function boxAtOrigin(width: number, height: number, depth: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(width, height, depth)
  geo.translate(0, height / 2, 0)
  return geo
}

function cylinderAtOrigin(radius: number, height: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius, radius, height, 16)
  geo.translate(0, height / 2, 0)
  return geo
}

function generatePlumbingFixtureGeometry(
  subtype: PlumbingFixtureSubtype,
  params: FixtureParams,
): THREE.BufferGeometry {
  const { width, depth, height } = params
  switch (subtype) {
    case 'valve':
      return cylinderAtOrigin(Math.min(width, depth) / 2, height)
    case 'pump':
      return boxAtOrigin(width, height, depth)
    case 'tank':
      return cylinderAtOrigin(Math.min(width, depth) / 2, height)
    case 'tee': {
      const main = cylinderAtOrigin(width / 4, depth)
      const branch = cylinderAtOrigin(width / 4, width)
      branch.rotateZ(Math.PI / 2)
      branch.translate(0, width / 4, 0)
      return mergeBufferGeometries([main, branch])
    }
    case 'elbow': {
      const a = cylinderAtOrigin(width / 4, width / 2)
      const b = cylinderAtOrigin(width / 4, width / 2)
      b.rotateZ(Math.PI / 2)
      b.translate(width / 4, width / 4, 0)
      return mergeBufferGeometries([a, b])
    }
    default:
      return boxAtOrigin(width, height, depth)
  }
}

function generateElectricalFixtureGeometry(
  subtype: ElectricalFixtureSubtype,
  params: FixtureParams,
): THREE.BufferGeometry {
  const { width, depth, height } = params
  switch (subtype) {
    case 'panel':
      return boxAtOrigin(width, height, depth)
    case 'switch':
    case 'outlet':
      return boxAtOrigin(width, height, depth)
    case 'light': {
      const shade = new THREE.ConeGeometry(Math.max(width, depth) / 2, height, 16)
      shade.translate(0, height / 2, 0)
      const bulb = new THREE.SphereGeometry(Math.min(width, depth) / 4, 12, 12)
      bulb.translate(0, height * 0.15, 0)
      return mergeBufferGeometries([shade, bulb])
    }
    default:
      return boxAtOrigin(width, height, depth)
  }
}

export function generateFixtureGeometry(
  category: 'PlumbingFixture' | 'ElectricalFixture',
  subtype: PlumbingFixtureSubtype | ElectricalFixtureSubtype,
  params: FixtureParams,
): THREE.BufferGeometry {
  if (category === 'PlumbingFixture') {
    return generatePlumbingFixtureGeometry(subtype as PlumbingFixtureSubtype, params)
  }
  return generateElectricalFixtureGeometry(subtype as ElectricalFixtureSubtype, params)
}

export function fixtureVolume(params: FixtureParams): number {
  return params.width * params.depth * params.height
}
