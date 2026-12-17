import { useState, useEffect } from 'react'
import './AuthOverlay.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Default temporary frontend-only handlers.
 * Kept modular so Phase 2 Supabase authentication & dashboard redirect
 * can be plugged in via `authHandlers` without touching the UI component.
 */
const defaultFrontendAuthHandlers = {
  async login({ email }) {
    await new Promise((resolve) => window.setTimeout(resolve, 360))
    return {
      mode: 'login',
      email: email.trim(),
    }
  },
  async signup({ name, email }) {
    await new Promise((resolve) => window.setTimeout(resolve, 420))
    return {
      mode: 'signup',
      name: name.trim(),
      email: email.trim(),
    }
  },
  async resetPassword({ email }) {
    await new Promise((resolve) => window.setTimeout(resolve, 260))
    return {
      email: email.trim(),
    }
  },
}

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg
        width="16"
        height="14"
        viewBox="0 0 16 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M1.3 7C2.6 4.1 5.05 2.5 8 2.5C10.95 2.5 13.4 4.1 14.7 7C13.4 9.9 10.95 11.5 8 11.5C5.05 11.5 2.6 9.9 1.3 7Z"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="8" cy="7" r="2.05" stroke="currentColor" strokeWidth="1.15" />
        <line
          x1="2.3"
          y1="12.2"
          x2="13.7"
          y2="1.8"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  return (
    <svg
      width="16"
      height="14"
      viewBox="0 0 16 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M1.3 7C2.6 4.1 5.05 2.5 8 2.5C10.95 2.5 13.4 4.1 14.7 7C13.4 9.9 10.95 11.5 8 11.5C5.05 11.5 2.6 9.9 1.3 7Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="7" r="2.05" stroke="currentColor" strokeWidth="1.15" />
    </svg>
  )
}

function AuthOverlay({
  authState,
  onAuthStateChange,
  onExitAuth,
  authHandlers = defaultFrontendAuthHandlers,
}) {
  const isVisible = authState === 'login' || authState === 'signup'

  // Remember last active auth mode so closing back to 'landing' fades out cleanly at current card height
  const [renderedMode, setRenderedMode] = useState('login')

  // Login form state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [loginFeedback, setLoginFeedback] = useState({ text: '', type: 'error' })

  // Sign Up form state
  const [signupName, setSignupName] = useState('')
  const [signupEmail, setSignupEmail] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('')
  const [showSignupPassword, setShowSignupPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [signupFeedback, setSignupFeedback] = useState({ text: '', type: 'error' })

  // Shared submission & temporary authenticated preview state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [authSuccess, setAuthSuccess] = useState(null)

  useEffect(() => {
    if (authState === 'login' || authState === 'signup') {
      setRenderedMode(authState)
      return undefined
    }

    const cleanupTimer = window.setTimeout(() => {
      setAuthSuccess(null)
      setLoginFeedback({ text: '', type: 'error' })
      setSignupFeedback({ text: '', type: 'error' })
    }, 360)

    return () => window.clearTimeout(cleanupTimer)
  }, [authState])

  const activeMode = isVisible ? authState : renderedMode
  const isSuccessActive = Boolean(authSuccess)
  const cardSizeClass =
    !isSuccessActive && activeMode === 'signup' ? 'is-signup' : 'is-login'

  const handleReturnToLanding = () => {
    setLoginFeedback({ text: '', type: 'error' })
    setSignupFeedback({ text: '', type: 'error' })
    if (onExitAuth) {
      onExitAuth()
    } else {
      onAuthStateChange('landing')
    }
  }

  const handleSwitchMode = (nextMode) => {
    if (isSubmitting) return
    setAuthSuccess(null)
    setLoginFeedback({ text: '', type: 'error' })
    setSignupFeedback({ text: '', type: 'error' })
    onAuthStateChange(nextMode)
  }

  const handleForgotPassword = async () => {
    if (isSubmitting) return
    const trimmedEmail = loginEmail.trim()
    if (!trimmedEmail) {
      setLoginFeedback({
        text: 'Enter your email above to request a password reset.',
        type: 'info',
      })
      return
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setLoginFeedback({
        text: 'Please enter a valid email address.',
        type: 'error',
      })
      return
    }

    setIsSubmitting(true)
    try {
      await authHandlers.resetPassword({ email: trimmedEmail })
      setLoginFeedback({
        text: `Password reset preview queued for ${trimmedEmail}.`,
        type: 'info',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleLoginSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const trimmedEmail = loginEmail.trim()
    if (!trimmedEmail || !loginPassword) {
      setLoginFeedback({
        text: 'Please enter both your email and password.',
        type: 'error',
      })
      return
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setLoginFeedback({
        text: 'Please enter a valid email address.',
        type: 'error',
      })
      return
    }

    setLoginFeedback({ text: '', type: 'error' })
    setIsSubmitting(true)
    try {
      const result = await authHandlers.login({
        email: trimmedEmail,
        password: loginPassword,
      })
      setAuthSuccess(result)
    } catch (err) {
      setLoginFeedback({
        text: err?.message || 'Unable to sign in. Please try again.',
        type: 'error',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSignupSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const trimmedName = signupName.trim()
    const trimmedEmail = signupEmail.trim()

    if (!trimmedName || !trimmedEmail || !signupPassword || !signupConfirmPassword) {
      setSignupFeedback({
        text: 'Please complete all registration fields.',
        type: 'error',
      })
      return
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setSignupFeedback({
        text: 'Please enter a valid email address.',
        type: 'error',
      })
      return
    }
    if (signupPassword.length < 6) {
      setSignupFeedback({
        text: 'Password must be at least 6 characters.',
        type: 'error',
      })
      return
    }
    if (signupPassword !== signupConfirmPassword) {
      setSignupFeedback({
        text: 'Passwords do not match.',
        type: 'error',
      })
      return
    }

    setSignupFeedback({ text: '', type: 'error' })
    setIsSubmitting(true)
    try {
      const result = await authHandlers.signup({
        name: trimmedName,
        email: trimmedEmail,
        password: signupPassword,
      })
      setAuthSuccess(result)
    } catch (err) {
      setSignupFeedback({
        text: err?.message || 'Unable to create account. Please try again.',
        type: 'error',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResetAuthenticatedPreview = () => {
    setAuthSuccess(null)
    setLoginPassword('')
    setSignupPassword('')
    setSignupConfirmPassword('')
  }

  const isLoginPanelActive = isVisible && !isSuccessActive && activeMode === 'login'
  const isSignupPanelActive = isVisible && !isSuccessActive && activeMode === 'signup'
  const isSuccessPanelActive = isVisible && isSuccessActive

  return (
    <div
      className={`auth-overlay-card ${cardSizeClass} ${isVisible ? 'is-visible' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isVisible}
      aria-label={
        activeMode === 'signup' ? 'Create an Accumulate account' : 'Sign in to Accumulate'
      }
    >
      <h2 className="auth-card-title">ACCUMULATE</h2>

      {/* LOGIN PANEL */}
      <div
        className={`auth-form-panel ${isLoginPanelActive ? 'is-active' : ''}`}
        aria-hidden={!isLoginPanelActive}
      >
        <p className="auth-card-subtitle">Sign in to your account</p>

        <form className="auth-login-form" onSubmit={handleLoginSubmit} noValidate>
          <div className="auth-field-group">
            <label className="auth-field-label" htmlFor="accumulate-login-email">
              Email
            </label>
            <div className="auth-input-wrapper">
              <input
                id="accumulate-login-email"
                className="auth-input"
                type="email"
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value)
                  if (loginFeedback.text) setLoginFeedback({ text: '', type: 'error' })
                }}
                disabled={!isLoginPanelActive || isSubmitting}
                tabIndex={isLoginPanelActive ? 0 : -1}
              />
            </div>
          </div>

          <div className="auth-field-group">
            <label className="auth-field-label" htmlFor="accumulate-login-password">
              Password
            </label>
            <div className="auth-input-wrapper">
              <input
                id="accumulate-login-password"
                className="auth-input has-toggle"
                type={showLoginPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value)
                  if (loginFeedback.text) setLoginFeedback({ text: '', type: 'error' })
                }}
                disabled={!isLoginPanelActive || isSubmitting}
                tabIndex={isLoginPanelActive ? 0 : -1}
              />
              <button
                type="button"
                className="auth-eye-toggle"
                onClick={() => setShowLoginPassword((prev) => !prev)}
                aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                tabIndex={isLoginPanelActive ? 0 : -1}
              >
                <EyeIcon visible={showLoginPassword} />
              </button>
            </div>
          </div>

          <div className="auth-forgot-row">
            <button
              type="button"
              className="auth-forgot-btn"
              onClick={handleForgotPassword}
              disabled={!isLoginPanelActive || isSubmitting}
              tabIndex={isLoginPanelActive ? 0 : -1}
            >
              Forgot password?
            </button>
          </div>

          <div
            className={`auth-feedback-msg ${loginFeedback.type === 'info' ? 'is-info' : ''}`}
            role="status"
            aria-live="polite"
          >
            {loginFeedback.text}
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={!isLoginPanelActive || isSubmitting}
            tabIndex={isLoginPanelActive ? 0 : -1}
          >
            {isSubmitting && activeMode === 'login' ? 'Signing in...' : 'Login'}
          </button>

          <p className="auth-switch-prompt">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              className="auth-switch-link"
              onClick={() => handleSwitchMode('signup')}
              tabIndex={isLoginPanelActive ? 0 : -1}
            >
              Sign up
            </button>
          </p>

          <p className="auth-legal-text">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </form>
      </div>

      {/* SIGN UP PANEL */}
      <div
        className={`auth-form-panel ${isSignupPanelActive ? 'is-active' : ''}`}
        aria-hidden={!isSignupPanelActive}
      >
        <form className="auth-signup-form" onSubmit={handleSignupSubmit} noValidate>
          <div className="auth-field-group">
            <label className="auth-field-label" htmlFor="accumulate-signup-name">
              Name
            </label>
            <div className="auth-input-wrapper">
              <input
                id="accumulate-signup-name"
                className="auth-input"
                type="text"
                autoComplete="name"
                value={signupName}
                onChange={(e) => {
                  setSignupName(e.target.value)
                  if (signupFeedback.text) setSignupFeedback({ text: '', type: 'error' })
                }}
                disabled={!isSignupPanelActive || isSubmitting}
                tabIndex={isSignupPanelActive ? 0 : -1}
              />
            </div>
          </div>

          <div className="auth-field-group">
            <label className="auth-field-label" htmlFor="accumulate-signup-email">
              Email
            </label>
            <div className="auth-input-wrapper">
              <input
                id="accumulate-signup-email"
                className="auth-input"
                type="email"
                autoComplete="email"
                value={signupEmail}
                onChange={(e) => {
                  setSignupEmail(e.target.value)
                  if (signupFeedback.text) setSignupFeedback({ text: '', type: 'error' })
                }}
                disabled={!isSignupPanelActive || isSubmitting}
                tabIndex={isSignupPanelActive ? 0 : -1}
              />
            </div>
          </div>

          <div className="auth-field-group">
            <label className="auth-field-label" htmlFor="accumulate-signup-password">
              Password
            </label>
            <div className="auth-input-wrapper">
              <input
                id="accumulate-signup-password"
                className="auth-input has-toggle"
                type={showSignupPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={signupPassword}
                onChange={(e) => {
                  setSignupPassword(e.target.value)
                  if (signupFeedback.text) setSignupFeedback({ text: '', type: 'error' })
                }}
                disabled={!isSignupPanelActive || isSubmitting}
                tabIndex={isSignupPanelActive ? 0 : -1}
              />
              <button
                type="button"
                className="auth-eye-toggle"
                onClick={() => setShowSignupPassword((prev) => !prev)}
                aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                tabIndex={isSignupPanelActive ? 0 : -1}
              >
                <EyeIcon visible={showSignupPassword} />
              </button>
            </div>
          </div>

          <div className="auth-field-group">
            <label className="auth-field-label" htmlFor="accumulate-signup-confirm">
              Confirm Password
            </label>
            <div className="auth-input-wrapper">
              <input
                id="accumulate-signup-confirm"
                className="auth-input has-toggle"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={signupConfirmPassword}
                onChange={(e) => {
                  setSignupConfirmPassword(e.target.value)
                  if (signupFeedback.text) setSignupFeedback({ text: '', type: 'error' })
                }}
                disabled={!isSignupPanelActive || isSubmitting}
                tabIndex={isSignupPanelActive ? 0 : -1}
              />
              <button
                type="button"
                className="auth-eye-toggle"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                }
                tabIndex={isSignupPanelActive ? 0 : -1}
              >
                <EyeIcon visible={showConfirmPassword} />
              </button>
            </div>
          </div>

          <div className="auth-feedback-msg" role="status" aria-live="polite">
            {signupFeedback.text}
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={!isSignupPanelActive || isSubmitting}
            tabIndex={isSignupPanelActive ? 0 : -1}
          >
            {isSubmitting && activeMode === 'signup' ? 'Creating Account...' : 'Create Account'}
          </button>

          <p className="auth-switch-prompt">
            Already have an account?{' '}
            <button
              type="button"
              className="auth-switch-link"
              onClick={() => handleSwitchMode('login')}
              tabIndex={isSignupPanelActive ? 0 : -1}
            >
              Login
            </button>
          </p>

          <p className="auth-legal-text">
            By creating account, you agree to our Terms of Service and Privacy Policy
          </p>
        </form>
      </div>

      {/* TEMPORARY FRONTEND-ONLY AUTHENTICATED SUCCESS STATE */}
      <div
        className={`auth-form-panel ${isSuccessPanelActive ? 'is-active' : ''}`}
        aria-hidden={!isSuccessPanelActive}
      >
        <div className="auth-success-panel">
          <div className="auth-success-badge" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M4.5 10.5L8.2 14.2L15.5 6.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h3 className="auth-success-heading">
            {authSuccess?.mode === 'signup' ? 'Account Created' : 'Signed In Successfully'}
          </h3>
          <p className="auth-success-detail">
            {authSuccess?.name ? `${authSuccess.name} · ` : ''}
            {authSuccess?.email}
          </p>
          <p className="auth-success-note">
            Temporary frontend authentication complete. Ready to connect to Supabase and redirect
            to the Accumulate dashboard.
          </p>
          <button
            type="button"
            className="auth-submit-btn"
            onClick={() => {
              handleResetAuthenticatedPreview()
              handleReturnToLanding()
            }}
            tabIndex={isSuccessPanelActive ? 0 : -1}
          >
            Return to Landing Page
          </button>
          <p className="auth-switch-prompt">
            Want to test another flow?{' '}
            <button
              type="button"
              className="auth-switch-link"
              onClick={() => {
                handleResetAuthenticatedPreview()
                handleSwitchMode('login')
              }}
              tabIndex={isSuccessPanelActive ? 0 : -1}
            >
              Back to Login
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default AuthOverlay
