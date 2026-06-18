import type { BimObject } from '@/types/bim'

export function isObjectLocked(obj: BimObject | undefined): boolean {
  return obj?.locked === true
}
