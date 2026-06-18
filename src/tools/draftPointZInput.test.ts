import { describe, expect, it } from 'vitest'
import { draftZInputDisplay, reduceDraftZInput } from './draftPointZInput'

describe('reduceDraftZInput', () => {
  it('replaces value on first digit', () => {
    expect(reduceDraftZInput(null, 3, '5')).toEqual({ text: '5', z: 5 })
  })

  it('appends on subsequent digits', () => {
    expect(reduceDraftZInput('5', 5, '0')).toEqual({ text: '50', z: 50 })
  })

  it('backspace removes last digit', () => {
    expect(reduceDraftZInput('50', 50, 'Backspace')).toEqual({ text: '5', z: 5 })
  })

  it('supports decimal entry', () => {
    expect(reduceDraftZInput('5', 5, '.')).toEqual({ text: '5.', z: 5 })
    expect(reduceDraftZInput('5.', 5, '2')).toEqual({ text: '5.2', z: 5.2 })
  })
})

describe('draftZInputDisplay', () => {
  it('shows buffer when typing', () => {
    expect(draftZInputDisplay('5.', 3)).toBe('5.')
  })

  it('falls back to z value', () => {
    expect(draftZInputDisplay(null, 3)).toBe('3')
  })
})
