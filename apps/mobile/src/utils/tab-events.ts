/** Toque na aba já ativa → «voltar ao topo». A aba emite o nome da rota; o ecrã com scroll subscreve. */
type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();

export function onTabReselect(route: string, fn: Listener) {
  const set = listeners.get(route) ?? new Set<Listener>();
  set.add(fn);
  listeners.set(route, set);
  return () => { set.delete(fn); };
}

export function emitTabReselect(route: string) {
  listeners.get(route)?.forEach((fn) => fn());
}
