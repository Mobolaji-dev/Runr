import { useState } from 'react'
import { Link } from 'react-router-dom'
import AppLayout from '../components/ui/AppLayout.jsx'
import TaskCard from '../components/ui/TaskCard.jsx'
import { DEMO_ERRANDS } from '../data/demoErrands.js'
import { ROUTES } from '../routes.js'
import { getCurrentSessionUser } from '../api/authApi.js'

function MyErrandsPage() {
  const [mode, setMode] = useState(() => {
    try { return window.localStorage.getItem('runr_preview_mode') || 'REQUESTING' } catch { return 'REQUESTING' }
  })
  const user = getCurrentSessionUser() || {}
  function handleModeChange(value) {
    setMode(value)
    try { window.localStorage.setItem('runr_preview_mode', value) } catch { /* local preview preference only */ }
    window.dispatchEvent(new Event('runr-mode-change'))
  }
  const errand = mode === 'RUNNING'
    ? { ...DEMO_ERRANDS[0], id: DEMO_ERRANDS[0].id, your_role: 'RUNNER', poster: { full_name: 'Chidi K.', is_verified_student: true } }
    : { ...DEMO_ERRANDS[0], your_role: 'POSTER', status: 'OPEN', poster: { full_name: user.full_name || 'You', is_verified_student: Boolean(user.is_verified_student) } }

  return (
    <AppLayout>
      <div className="space-y-6">
        <header>
          <p className="text-body font-bold text-muted">My errands</p>
          <h1 className="mt-2 text-display font-extrabold text-ink">Your errands</h1>
          <div className="mt-5 grid grid-cols-2 gap-2 rounded-lg border border-line bg-bg p-1">
            {['REQUESTING', 'RUNNING'].map((value) => (
              <button key={value} type="button" aria-pressed={mode === value} onClick={() => handleModeChange(value)} className={`min-h-12 rounded-md px-2 text-body font-bold focus-visible:outline-2 focus-visible:outline-primary ${mode === value ? 'bg-on-primary text-on-inverse' : 'text-muted'}`}>
                {value === 'REQUESTING' ? 'Requesting' : 'Running'}
              </button>
            ))}
          </div>
        </header>
        <section aria-labelledby="active-errands-title">
          <div className="mb-3 flex items-center justify-between"><h2 id="active-errands-title" className="text-title font-bold text-ink">Active errands</h2><span className="rounded-pill bg-primary-tint px-3 py-2 text-small font-bold text-primary-link">1 active</span></div>
          <TaskCard task={errand} variant="myErrands" />
        </section>
        <Link to={ROUTES.BROWSE} className="inline-flex min-h-tap items-center text-body font-bold text-primary-link">Browse campus errands</Link>
      </div>
    </AppLayout>
  )
}

export default MyErrandsPage
