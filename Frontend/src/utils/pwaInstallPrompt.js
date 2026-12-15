let installEvent = null
const listeners = new Set()

function notifyListeners() {
  listeners.forEach((listener) => listener(installEvent))
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    installEvent = event
    notifyListeners()
  })

  window.addEventListener('appinstalled', () => {
    installEvent = null
    notifyListeners()
  })
}

export function subscribeToInstallPrompt(listener) {
  listeners.add(listener)
  listener(installEvent)
  return () => listeners.delete(listener)
}

export function getInstallPrompt() {
  return installEvent
}

export function clearInstallPrompt() {
  installEvent = null
  notifyListeners()
}
