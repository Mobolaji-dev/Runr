/**
 * Single switch controlling whether API calls use local mock data or the real backend.
 * Default is mock ON so the app works without a running backend.
 * Set VITE_USE_MOCK_API=false in .env to connect to the real backend.
 */
export function isMockApiEnabled() {
  return import.meta.env.VITE_USE_MOCK_API !== 'false'
}
