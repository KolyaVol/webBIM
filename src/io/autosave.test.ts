import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { initAutosave, restoreAutosave } from './autosave'
import { serializeProject } from './serialize'
import { useProjectStore } from '@/state/projectStore'
import { buildSampleProject } from '@/test/helpers'

describe('autosave', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useProjectStore.getState().newProject()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('restores valid autosave data', () => {
    const project = buildSampleProject()
    localStorage.setItem('webbim_autosave', serializeProject(project))

    const restored = restoreAutosave()
    expect(restored).toBe(true)
    expect(useProjectStore.getState().project.name).toBe('Test Project')
    expect(Object.keys(useProjectStore.getState().project.objects)).toHaveLength(4)
  })

  it('clears corrupt autosave and returns false', () => {
    localStorage.setItem('webbim_autosave', '{not valid json')
    const restored = restoreAutosave()
    expect(restored).toBe(false)
    expect(localStorage.getItem('webbim_autosave')).toBeNull()
  })

  it('persists project changes after debounce', () => {
    const cleanup = initAutosave()
    const wall = Object.values(buildSampleProject().objects).find((o) => o.category === 'Wall')!
    useProjectStore.getState().addObject(wall)

    vi.advanceTimersByTime(900)

    const saved = localStorage.getItem('webbim_autosave')
    expect(saved).toBeTruthy()
    expect(saved).toContain(wall.id)
    cleanup()
  })
})
