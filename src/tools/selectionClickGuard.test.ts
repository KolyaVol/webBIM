import { describe, expect, it } from 'vitest'
import { armMarqueeClickSuppress, shouldIgnoreSelectClick } from './selectionClickGuard'

describe('selectionClickGuard', () => {
  it('ignores ctrl or meta clicks', () => {
    expect(shouldIgnoreSelectClick({ ctrlKey: true, metaKey: false })).toBe(true)
    expect(shouldIgnoreSelectClick({ ctrlKey: false, metaKey: true })).toBe(true)
  })

  it('consumes one click after marquee drag', () => {
    armMarqueeClickSuppress()
    expect(shouldIgnoreSelectClick({ ctrlKey: false, metaKey: false })).toBe(true)
    expect(shouldIgnoreSelectClick({ ctrlKey: false, metaKey: false })).toBe(false)
  })
})
