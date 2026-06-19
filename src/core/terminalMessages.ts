import type { BimObject } from '@/types/bim'

const UNLOCK_HINT =
  'Unlock the element in the Properties panel or Project Tree to edit it.'

export function objectDetail(obj: BimObject): string {
  return `Object: ${obj.name}\nID: ${obj.id}\nType: ${obj.type}\nCategory: ${obj.category}\n\n${UNLOCK_HINT}`
}

export function lockedModifyMessage(obj: BimObject, action: string): string {
  return `Cannot ${action} "${obj.name}" — element is locked`
}

export function lockedSkippedMessage(objs: BimObject[], action: string): string {
  if (objs.length === 1) {
    return `Skipped locked element "${objs[0].name}" while ${action}`
  }
  return `Skipped ${objs.length} locked element(s) while ${action}`
}

export function lockedSkippedDetail(objs: BimObject[], action: string): string {
  const names = objs.map((o) => `• ${o.name} (${o.id})`).join('\n')
  return `The following locked elements were not ${action}:\n${names}\n\n${UNLOCK_HINT}`
}

export function describePatchAction(patch: Partial<BimObject>): string {
  if ('transform' in patch) return 'move or rotate'
  if ('geometry' in patch) return 'edit geometry'
  if ('name' in patch) return 'rename'
  if ('materialIds' in patch) return 'change material'
  if ('metadata' in patch) return 'edit properties'
  if ('relationships' in patch) return 'edit relationships'
  return 'modify'
}
