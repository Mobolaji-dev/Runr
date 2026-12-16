/**
 * Single switch controlling whether API calls use local mock data or the real backend.
 * Default is mock ON so the app works without a running backend.
 * Copy .env.example to .env to use the local API contract.
 */
export function isMockApiEnabled() {
  return import.meta.env.VITE_USE_MOCK_API !== 'false'
}
