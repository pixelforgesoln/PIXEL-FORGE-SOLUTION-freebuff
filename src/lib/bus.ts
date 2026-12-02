// Tiny event bus so the pricing panel can preselect a project type in the
// contact form without threading state through every section.
const EVENT = 'pf:project'

export function pickProject(projectType: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: projectType }))
}

export function onProjectPick(handler: (projectType: string) => void) {
  const listener = (event: Event) => handler((event as CustomEvent<string>).detail)
  window.addEventListener(EVENT, listener)
  return () => window.removeEventListener(EVENT, listener)
}
