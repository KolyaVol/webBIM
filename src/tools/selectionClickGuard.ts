let suppressNextClick = false

export function armMarqueeClickSuppress(): void {
  suppressNextClick = true
}

export function shouldIgnoreSelectClick(event: {
  ctrlKey: boolean
  metaKey: boolean
}): boolean {
  if (event.ctrlKey || event.metaKey) return true
  if (!suppressNextClick) return false
  suppressNextClick = false
  return true
}
