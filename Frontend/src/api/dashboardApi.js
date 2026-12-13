// Mock first. To connect the backend, set VITE_USE_MOCK_API to false; the screens do not change.
import { apiClient } from './apiClient.js'
import { adaptDashboardResponse } from './adapters/adaptDashboardResponse.js'
import { getDashboardMock } from './mocks/dashboardMock.js'
import { isMockApiEnabled } from '../config/apiMode.js'

/**
 * Fetches Home dashboard data from mock or GET /me/dashboard and normalizes it.
 */
export async function fetchDashboard({ signal } = {}) {
  const raw = isMockApiEnabled()
    ? await getDashboardMock({ signal })
    : await apiClient.get('/me/dashboard', { signal })

  return adaptDashboardResponse(raw)
}
