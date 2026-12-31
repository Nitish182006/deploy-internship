import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function LoginPage() {
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [authMode, setAuthMode] = useState('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isSignUp = authMode === 'signup'

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
  }

  function switchMode(nextMode) {
    setAuthMode(nextMode)
    setError('')
    setPassword('')
    setConfirmPassword('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (isSignUp) {
      if (name.trim().length < 2) {
        setError('Please enter your full name.')
        return
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
    }

    setSubmitting(true)
    try {
      const authenticatedUser = isSignUp
        ? await register(name.trim(), email.trim(), password)
        : await login(email.trim(), password)
      const requestedPath = location.state?.from?.pathname
      if (requestedPath && requestedPath !== '/login') {
        navigate(requestedPath, { replace: true })
      } else {
        navigate(authenticatedUser.role === 'admin' ? '/admin' : '/dashboard', {
          replace: true,
        })
      }
    } catch (authError) {
      setError(authError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <span className="brand-logo" aria-hidden="true">SH</span>
          <div>
            <p className="brand-title">ScholarHub</p>
            <p className="brand-subtitle">Secure Student Directory</p>
          </div>
        </div>

        <div className="login-tabs" role="tablist" aria-label="Authentication options">
          <button
            type="button"
            role="tab"
            aria-selected={!isSignUp}
            className={`login-tab ${!isSignUp ? 'login-tab--active' : ''}`}
            onClick={() => switchMode('signin')}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignUp}
            className={`login-tab ${isSignUp ? 'login-tab--active' : ''}`}
            onClick={() => switchMode('signup')}
          >
            Create account
          </button>
        </div>

        <h1 id="login-title" className="login-title">
          {isSignUp ? 'Create account' : 'Sign in'}
        </h1>
        <p className="login-subtitle">
          {isSignUp
            ? 'Enter your details to get started.'
            : 'Use your email and password to continue.'}
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-error" role="alert">{error}</div>}

          {isSignUp && (
            <div className="form-field">
              <label className="form-label" htmlFor="register-name">Full name</label>
              <input
                id="register-name"
                className="form-input"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                placeholder="Enter your full name"
                required
              />
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              className="form-input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="login-password">Password</label>
            <input
              id="login-password"
              className="form-input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              placeholder={isSignUp ? 'At least 6 characters' : 'Enter your password'}
              required
            />
          </div>

          {isSignUp && (
            <div className="form-field">
              <label className="form-label" htmlFor="register-confirm-password">Confirm password</label>
              <input
                id="register-confirm-password"
                className="form-input"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                required
              />
            </div>
          )}

          <button className="btn btn-primary login-submit" type="submit" disabled={submitting}>
            {submitting
              ? isSignUp
                ? 'Creating account...'
                : 'Signing in...'
              : isSignUp
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>

        <p className="login-switch">
          {isSignUp ? (
            <>
              Already have an account?{' '}
              <button type="button" onClick={() => switchMode('signin')}>
                Sign in
              </button>
            </>
          ) : (
            <>
              New to ScholarHub?{' '}
              <button type="button" onClick={() => switchMode('signup')}>
                Create account
              </button>
            </>
          )}
        </p>
      </section>
    </main>
  )
}
