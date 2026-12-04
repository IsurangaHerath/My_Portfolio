// Tiny cross-component event bus (window CustomEvents) so the command palette,
// hero and chat widget can talk without lifting state into App.

export const EVENTS = {
  openChat: 'ih:open-chat',
  openPalette: 'ih:open-palette',
  openProject: 'ih:open-project',
  openCertificate: 'ih:open-certificate',
} as const;

const emit = (name: string, detail?: unknown) => window.dispatchEvent(new CustomEvent(name, { detail }));

export const openChat = () => emit(EVENTS.openChat);
export const openPalette = () => emit(EVENTS.openPalette);
export const openProject = (id: string) => emit(EVENTS.openProject, id);
export const openCertificate = (id: string) => emit(EVENTS.openCertificate, id);

/** Subscribe to one of the events above; returns an unsubscribe function. */
export function onEvent<T = undefined>(name: string, handler: (detail: T) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<T>).detail);
  window.addEventListener(name, listener);
  return () => window.removeEventListener(name, listener);
}

export const scrollToSection = (selector: string) =>
  document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
