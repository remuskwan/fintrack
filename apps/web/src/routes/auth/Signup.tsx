import { signInWithGoogle, supabase } from '../../lib/supabase'
import { useState } from 'react'
import { Link } from 'react-router-dom'

export function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleGoogle = async () => {
    setError('')
    const { error } = await signInWithGoogle()
    if (error) setError(error.message)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    setError('')
    setLoading(true)
    const { error } = await supabase.auth.signUp({ email, password })
    setLoading(false)
    if (error) {
      setError(error.message)
    } else {
      setDone(true)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--color-paper)' }}>
      {/* Left panel */}
      <div style={{
        flex: '0 0 420px',
        background: 'var(--color-ink)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '3rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', bottom: '-80px', right: '-80px', width: 320, height: 320, borderRadius: '50%', border: '1px solid rgba(169,129,66,0.2)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-40px', right: '-40px', width: 200, height: 200, borderRadius: '50%', border: '1px solid rgba(169,129,66,0.15)', pointerEvents: 'none' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: 32, height: 32, background: 'var(--color-brass)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 600, color: 'white', letterSpacing: '-0.02em' }}>FinTrack</span>
        </div>

        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.25rem', fontWeight: 600, color: 'white', letterSpacing: '-0.03em', lineHeight: 1.15, marginBottom: '1rem' }}>
            Start your ledger today.
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
            Get a clear picture of your net worth and take control of your finances.
          </p>
        </div>

        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem' }}>No credit card required.</p>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem' }}>
        <div style={{ width: '100%', maxWidth: 360 }} className="reveal">
          {done ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--color-emerald-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-emerald)" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.375rem', fontWeight: 600, letterSpacing: '-0.025em', marginBottom: '0.5rem' }}>Check your email</h2>
              <p style={{ color: 'var(--color-ink-faint)', fontSize: '0.9375rem', marginBottom: '1.5rem' }}>
                We sent a confirmation link to <strong>{email}</strong>
              </p>
              <Link to="/login" className="btn btn-ghost" style={{ textDecoration: 'none' }}>Back to sign in</Link>
            </div>
          ) : (
            <>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-0.025em', marginBottom: '0.5rem' }}>Create account</h2>
              <p style={{ color: 'var(--color-ink-faint)', fontSize: '0.875rem', marginBottom: '2rem' }}>
                Already have an account?{' '}
                <Link to="/login" style={{ color: 'var(--color-emerald)', textDecoration: 'none', fontWeight: 500 }}>Sign in</Link>
              </p>

              <button
                type="button"
                onClick={handleGoogle}
                className="btn btn-lg"
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.625rem',
                  background: 'var(--color-paper)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-ink)',
                  marginBottom: '1.25rem',
                }}
              >
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 29.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21c10.5 0 20-7.6 20-21 0-1.3-.2-2.7-.5-4z"/>
                  <path fill="#34A853" d="M6.3 14.7l7 5.1C15.1 16 19.2 13 24 13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 5.1 29.6 3 24 3c-7.6 0-14.2 4.6-17.7 11.7z"/>
                  <path fill="#FBBC05" d="M24 45c5.8 0 10.8-1.9 14.6-5.2l-6.7-5.5C29.9 35.9 27.1 37 24 37c-5.1 0-9.4-3.4-11-8l-6.9 5.3C9.6 40.6 16.3 45 24 45z"/>
                  <path fill="#EA4335" d="M44.5 20H24v8.5h11.8c-.6 2.8-2.2 5.2-4.5 6.8l6.7 5.5C42.1 37.2 45 31 45 24c0-1.3-.2-2.7-.5-4z"/>
                </svg>
                Continue with Google
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--color-ink-faint)', whiteSpace: 'nowrap' }}>or sign up with email</span>
                <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--color-ink-muted)' }}>Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus placeholder="you@example.com" className="field-input" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--color-ink-muted)' }}>Password</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Min. 8 characters" className="field-input" />
                </div>

                {error && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-clay)', padding: '0.625rem 0.875rem', background: 'var(--color-clay-pale)', borderRadius: '0.5rem' }}>
                    {error}
                  </p>
                )}

                <button type="submit" disabled={loading} className="btn btn-primary btn-lg" style={{ marginTop: '0.25rem' }}>
                  {loading ? 'Creating account…' : 'Create account'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
