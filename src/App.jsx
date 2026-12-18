import { useCallback, useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import EmployeeDashboard from './components/EmployeeDashboard.jsx'
import LoginPage from './components/LoginPage.jsx'
import ManagerDashboard from './components/ManagerDashboard.jsx'
import WorkspaceLayout from './components/WorkspaceLayout.jsx'
import { EMPLOYEES, MANAGER_ACCOUNT } from './data/team.js'
import { listReviews, saveReview } from './services/reviews.js'

const sessionStorageKey = 'northstar-demo-session-v1'

function getSavedUser() {
  const savedUserId = localStorage.getItem(sessionStorageKey)
  if (!savedUserId) return null
  if (savedUserId === MANAGER_ACCOUNT.id) return MANAGER_ACCOUNT

  const employee = EMPLOYEES.find((member) => member.id === savedUserId)
  return employee ? { ...employee, role: 'employee' } : null
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(getSavedUser)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!user) return undefined

    let active = true
    setLoading(true)
    setLoadError('')

    listReviews()
      .then((data) => {
        if (active) setReviews(data)
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user, refreshKey])

  const handleSaveReview = useCallback(async (review) => {
    const savedReview = await saveReview(review)
    setReviews((current) => [
      savedReview,
      ...current.filter(
        (item) =>
          !(
            item.employee_id === savedReview.employee_id &&
            item.review_month.slice(0, 7) === savedReview.review_month.slice(0, 7)
          ),
      ),
    ])
    return savedReview
  }, [])

  const handleLogin = (nextUser) => {
    localStorage.setItem(sessionStorageKey, nextUser.id)
    setUser(nextUser)
    navigate(nextUser.role === 'manager' ? '/manager' : '/team', { replace: true })
  }

  const handleLogout = () => {
    localStorage.removeItem(sessionStorageKey)
    setUser(null)
    setReviews([])
    setLoadError('')
    navigate('/', { replace: true })
  }

  const validPaths = ['/', '/manager', '/team']
  const userPath = user?.role === 'manager' ? '/manager' : '/team'

  if (!validPaths.includes(location.pathname)) {
    return <Navigate replace to="/" />
  }

  if (user && location.pathname !== userPath) {
    return <Navigate replace to={userPath} />
  }

  if (!user) {
    const role = location.pathname === '/team' ? 'employee' : 'manager'

    return (
      <LoginPage
        initialRole={role}
        onLogin={handleLogin}
        onRoleChange={(nextRole) => navigate(nextRole === 'manager' ? '/manager' : '/team')}
      />
    )
  }

  return (
    <WorkspaceLayout user={user} onLogout={handleLogout}>
      {loadError && (
        <div
          className="mb-5 flex items-center justify-between gap-3 rounded-[10px] border border-[#f1d9d9] bg-[#fff6f5] px-3.5 py-3 text-xs text-[#a5484b]"
          role="alert"
        >
          <span>{loadError}</span>
          <button
            className="shrink-0 rounded px-2 py-1 text-xs font-bold text-[#745bc4] hover:bg-[#f4f1fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9b0ff]"
            onClick={() => setRefreshKey((current) => current + 1)}
            type="button"
          >
            Try again
          </button>
        </div>
      )}
      {loading ? (
        <div className="flex min-h-60 items-center justify-center gap-2.5 text-sm text-[#77768b]" role="status">
          <span className="size-4.5 animate-spin rounded-full border-2 border-[#e5e1f6] border-t-[#6d5bd0]" />
          Loading your check-ins…
        </div>
      ) : user.role === 'manager' ? (
        <ManagerDashboard
          reviews={reviews}
          onSaveReview={handleSaveReview}
          dataError={loadError}
        />
      ) : (
        <EmployeeDashboard user={user} reviews={reviews} />
      )}
    </WorkspaceLayout>
  )
}
