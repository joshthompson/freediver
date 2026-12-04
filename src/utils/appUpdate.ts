import { createSignal } from 'solid-js'
import { registerSW } from 'virtual:pwa-register'

// A newly deployed version of the game waits until the player is on the menu (see MenuScene), rather than
// reloading them wherever they are, as it did when the service worker updated itself (registerType 'prompt')
const [updateReady, setUpdateReady] = createSignal(false)
let registration: ServiceWorkerRegistration | undefined
let installUpdate: (() => Promise<void>) | undefined

export { updateReady }

export function registerAppUpdates() {
  installUpdate = registerSW({
    immediate: true,
    onNeedRefresh: () => setUpdateReady(true),
    onRegisteredSW: (_url, r) => { registration = r },
  })
}

// The browser looks for a new version only when the game is opened, so the menu asks too: a game left open
// for days still updates. Offline, there's nothing to find
export function checkForUpdate() {
  registration?.update().catch(() => {})
}

// Swaps in the waiting version, and reloads the page once it's in charge
export function applyUpdate() {
  return installUpdate?.()
}
