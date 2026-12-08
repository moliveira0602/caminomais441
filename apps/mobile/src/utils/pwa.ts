/** Nativo: sem service worker. Ver pwa.web.ts. */
export function registerServiceWorker() {}
export function canPromptInstall() { return false; }
export async function promptInstall(): Promise<boolean> { return false; }
export function isStandalone() { return true; }
export function platformHint(): "ios" | "android" | "desktop" | "native" { return "native"; }
export function onInstallAvailable(_cb: () => void) { return () => {}; }
