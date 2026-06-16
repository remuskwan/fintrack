import { useEffect } from 'react'
import { Navigate, Outlet, createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { supabase } from './lib/supabase'
import { Callback } from './routes/auth/Callback'
import { Login } from './routes/auth/Login'
import { Signup } from './routes/auth/Signup'
import { Accounts } from './routes/Accounts'
import { Budgets } from './routes/Budgets'
import { Dashboard } from './routes/Dashboard'
import { NetWorth } from './routes/NetWorth'
import { Transactions } from './routes/Transactions'
import { useAuthStore } from './stores/authStore'

function RequireAuth() {
  const session = useAuthStore((s) => s.session)
  const loading = useAuthStore((s) => s.loading)

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-paper)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: 32, height: 32, background: 'var(--color-brass)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--color-paper)">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-ink-faint)' }}>Loading…</p>
        </div>
      </div>
    )
  }

  if (!session) return <Navigate to="/login" replace />
  return <Outlet />
}

function AuthRedirect({ children }: { children: React.ReactNode }) {
  const session = useAuthStore((s) => s.session)
  const loading = useAuthStore((s) => s.loading)
  if (!loading && session) return <Navigate to="/" replace />
  return <>{children}</>
}

function AuthListener() {
  const setSession = useAuthStore((s) => s.setSession)
  const setLoading = useAuthStore((s) => s.setLoading)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [setSession, setLoading])

  return null
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <AuthRedirect>
        <Login />
      </AuthRedirect>
    ),
  },
  {
    path: '/signup',
    element: (
      <AuthRedirect>
        <Signup />
      </AuthRedirect>
    ),
  },
  {
    path: '/auth/callback',
    element: <Callback />,
  },
  {
    path: '/',
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'net-worth', element: <NetWorth /> },
          { path: 'accounts', element: <Accounts /> },
          { path: 'transactions', element: <Transactions /> },
          { path: 'budgets', element: <Budgets /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

export function App() {
  return (
    <>
      <AuthListener />
      <RouterProvider router={router} />
    </>
  )
}
