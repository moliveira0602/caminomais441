/** Os browsers não seguem a localização com o ecrã bloqueado: na web fica só o primeiro plano. */
export async function startTracking(): Promise<boolean> { return false; }
export async function stopTracking(): Promise<void> {}
