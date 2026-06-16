import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export function Callback() {
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate('/', { replace: true })
      } else {
        // Wait for the SDK to exchange the code via onAuthStateChange
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          subscription.unsubscribe()
          if (session) {
            navigate('/', { replace: true })
          } else {
            navigate('/login', { replace: true })
          }
        })
        // Fallback if no event fires within a reasonable time
        const timeout = setTimeout(() => {
          subscription.unsubscribe()
          navigate('/login', { replace: true })
        }, 5000)
        return () => clearTimeout(timeout)
      }
    })
  }, [navigate])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-paper)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        <div style={{ width: 32, height: 32, background: 'var(--color-brass)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--color-paper)">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-ink-faint)' }}>Signing you in…</p>
      </div>
    </div>
  )
}
