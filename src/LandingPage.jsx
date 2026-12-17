import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react'
import './LandingPage.css'
import GlowOrb from './GlowOrb'
import GlowOrb2 from './GlowOrb2'
import GlowOrb3 from './GlowOrb3'
import StripeOverlay from './StripeOverlay'
import StaticOrb from './StaticOrb'
import DashboardCards from './DashboardCards'
import StrategyComparisonCard from './StrategyComparisonCard'
import Mt5IntegrationCard from './Mt5IntegrationCard'
import FinalGlowOrb from './FinalGlowOrb'
import Footer from './Footer'
import WatchTutorial from './WatchTutorial'
import AuthOverlay from './AuthOverlay'

const SCROLL_LOCK_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
])

function LandingPage() {
  // 'landing' | 'login' | 'signup'
  const [authState, setAuthState] = useState('landing')
  const isAuthOpen = authState !== 'landing'

  const authStateRef = useRef(authState)
  authStateRef.current = authState

  const savedScrollRef = useRef({ x: 0, y: 0 })
  const scrollRestorationRafRef = useRef(0)

  // Enter full-screen authentication mode and push a single history entry
  const handleOpenAuth = useCallback((initialMode = 'login') => {
    if (authStateRef.current !== 'landing') return

    const mode = initialMode === 'signup' ? 'signup' : 'login'

    savedScrollRef.current = {
      x: window.scrollX,
      y: window.scrollY,
    }

    if (!window.history.state?.accumulateAuth) {
      window.history.pushState({ accumulateAuth: true, mode }, '')
    }

    setAuthState(mode)
  }, [])

  // Switch between Login and Sign Up without adding extra browser history entries
  const handleAuthStateChange = useCallback((nextState) => {
    if (nextState === 'login' || nextState === 'signup') {
      if (window.history.state?.accumulateAuth) {
        window.history.replaceState(
          { ...window.history.state, accumulateAuth: true, mode: nextState },
          ''
        )
      }
      setAuthState(nextState)
      return
    }

    setAuthState('landing')
  }, [])

  // Exit full-screen authentication mode consistently with browser history
  const handleExitAuth = useCallback(() => {
    if (window.history.state?.accumulateAuth) {
      window.history.back()
    } else {
      setAuthState('landing')
    }
  }, [])

  // Synchronize authentication mode with Browser Back / Forward navigation
  useEffect(() => {
    if (window.history.state?.accumulateAuth) {
      window.history.replaceState(
        { ...window.history.state, accumulateAuth: false, mode: undefined },
        ''
      )
    }

    const handlePopState = (event) => {
      if (event.state?.accumulateAuth) {
        if (authStateRef.current === 'landing') {
          savedScrollRef.current = {
            x: window.scrollX,
            y: window.scrollY,
          }
        }
        const restoredMode = event.state.mode === 'signup' ? 'signup' : 'login'
        setAuthState(restoredMode)
      } else {
        setAuthState('landing')
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Lock document/body scrolling while authentication is active and restore exact scroll offset on exit
  useLayoutEffect(() => {
    if (!isAuthOpen) return undefined

    if (scrollRestorationRafRef.current) {
      window.cancelAnimationFrame(scrollRestorationRafRef.current)
      scrollRestorationRafRef.current = 0
    }

    const htmlEl = document.documentElement
    const bodyEl = document.body

    const prevHtmlOverflow = htmlEl.style.overflow
    const prevHtmlOverscroll = htmlEl.style.overscrollBehavior
    const prevBodyOverflow = bodyEl.style.overflow
    const prevBodyOverscroll = bodyEl.style.overscrollBehavior
    const prevBodyTouchAction = bodyEl.style.touchAction
    const prevBodyPaddingRight = bodyEl.style.paddingRight
    const prevScrollbarGap = htmlEl.style.getPropertyValue('--auth-scrollbar-gap')
    const prevScrollRestoration = window.history.scrollRestoration

    const scrollbarWidth = window.innerWidth - htmlEl.clientWidth

    window.history.scrollRestoration = 'manual'
    htmlEl.style.overflow = 'hidden'
    htmlEl.style.overscrollBehavior = 'none'
    bodyEl.style.overflow = 'hidden'
    bodyEl.style.overscrollBehavior = 'none'
    bodyEl.style.touchAction = 'none'
    if (scrollbarWidth > 0) {
      bodyEl.style.paddingRight = `${scrollbarWidth}px`
      htmlEl.style.setProperty('--auth-scrollbar-gap', `${scrollbarWidth}px`)
    }

    const preventScroll = (event) => {
      event.preventDefault()
    }

    const preventKeyScroll = (event) => {
      if (!SCROLL_LOCK_KEYS.has(event.key)) return

      const target = event.target
      const tagName = target?.tagName
      const isEditable =
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        target?.isContentEditable

      if (isEditable) {
        if (event.key === 'PageUp' || event.key === 'PageDown') {
          event.preventDefault()
        }
        return
      }

      if (event.key === ' ' && (tagName === 'BUTTON' || tagName === 'A')) {
        return
      }

      event.preventDefault()
    }

    window.addEventListener('wheel', preventScroll, { passive: false })
    window.addEventListener('touchmove', preventScroll, { passive: false })
    window.addEventListener('keydown', preventKeyScroll)

    return () => {
      window.removeEventListener('wheel', preventScroll)
      window.removeEventListener('touchmove', preventScroll)
      window.removeEventListener('keydown', preventKeyScroll)

      htmlEl.style.overflow = prevHtmlOverflow
      htmlEl.style.overscrollBehavior = prevHtmlOverscroll
      bodyEl.style.overflow = prevBodyOverflow
      bodyEl.style.overscrollBehavior = prevBodyOverscroll
      bodyEl.style.touchAction = prevBodyTouchAction
      bodyEl.style.paddingRight = prevBodyPaddingRight
      if (prevScrollbarGap) {
        htmlEl.style.setProperty('--auth-scrollbar-gap', prevScrollbarGap)
      } else {
        htmlEl.style.removeProperty('--auth-scrollbar-gap')
      }

      const { x, y } = savedScrollRef.current
      window.scrollTo(x, y)

      scrollRestorationRafRef.current = window.requestAnimationFrame(() => {
        scrollRestorationRafRef.current = 0
        window.history.scrollRestoration = prevScrollRestoration
      })
    }
  }, [isAuthOpen])

  const heroIntroVisibilityStyle = {
    opacity: isAuthOpen ? 0 : 1,
    visibility: isAuthOpen ? 'hidden' : 'visible',
    pointerEvents: isAuthOpen ? 'none' : 'auto',
    transition: 'opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.36s ease',
  }

  return (
    <div className={`landing-page ${isAuthOpen ? 'is-auth-fullscreen' : ''}`}>
      <div className="landing-page-canvas">
        <GlowOrb />
        <GlowOrb2 />
        <GlowOrb3 />
        <StripeOverlay />
        <div
          style={{
            position: 'absolute',
            top: '63px',
            left: '702px',
            fontFamily: "'Khand', sans-serif",
            fontWeight: 400,
            fontSize: '22px',
            letterSpacing: '0.27em',
            color: '#FFFFFF',
            zIndex: 20,
          }}
        >
          ACCUMULATE
        </div>
        <h1
          aria-hidden={isAuthOpen}
          style={{
            position: 'absolute',
            top: '186px',
            left: '340px',
            width: '434.91px',
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 400,
            fontSize: '93.28px',
            letterSpacing: '-0.11em',
            lineHeight: '81.6px',
            textAlign: 'right',
            background: 'linear-gradient(115deg, #FFFFFF 0%, rgba(180, 180, 180, 0.98) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            boxSizing: 'content-box',
            paddingRight: '0.15em',
            zIndex: 20,
            ...heroIntroVisibilityStyle,
          }}
        >
          Record
        </h1>
        <div
          aria-hidden={isAuthOpen}
          style={{
            position: 'absolute',
            top: '267.6px',
            left: '428px',
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 400,
            fontSize: '93.28px',
            letterSpacing: '-0.11em',
            lineHeight: '81.6px',
            whiteSpace: 'nowrap',
            background: 'linear-gradient(115deg, #FFFFFF 0%, rgba(180, 180, 180, 0.98) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            boxSizing: 'content-box',
            paddingRight: '0.15em',
            zIndex: 20,
            ...heroIntroVisibilityStyle,
          }}
        >
          After You
        </div>
        <div
          aria-hidden={isAuthOpen}
          style={{
            position: 'absolute',
            top: '349.2px',
            left: '588px',
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 400,
            fontSize: '93.28px',
            letterSpacing: '-0.11em',
            lineHeight: '81.6px',
            whiteSpace: 'nowrap',
            background: 'linear-gradient(115deg, #FFFFFF 0%, rgba(180, 180, 180, 0.98) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            boxSizing: 'content-box',
            paddingRight: '0.15em',
            paddingBottom: '0.25em',
            zIndex: 20,
            ...heroIntroVisibilityStyle,
          }}
        >
          Leap
        </div>
        <p
          aria-hidden={isAuthOpen}
          style={{
            position: 'absolute',
            top: '467px',
            left: '781px',
            width: '395px',
            fontFamily: "'Sansation', sans-serif",
            fontStyle: 'normal',
            fontWeight: 400,
            fontSize: '23px',
            letterSpacing: '0em',
            lineHeight: '24px',
            textAlign: 'left',
            background: 'linear-gradient(95deg, #FFFFFF 0%, #999999 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            boxSizing: 'content-box',
            paddingRight: '0.15em',
            zIndex: 20,
            ...heroIntroVisibilityStyle,
          }}
        >
          A pretty setup means
          <br />
          nothing if you don't know when to
          <br />
          pull out
        </p>
        <button
          type="button"
          className="hero-get-started-btn"
          onClick={() => handleOpenAuth('login')}
          aria-hidden={isAuthOpen}
          tabIndex={isAuthOpen ? -1 : 0}
          style={{
            opacity: isAuthOpen ? 0 : 1,
            visibility: isAuthOpen ? 'hidden' : 'visible',
            pointerEvents: isAuthOpen ? 'none' : 'auto',
          }}
        >
          Get Started
        </button>
        <AuthOverlay
          authState={authState}
          onAuthStateChange={handleAuthStateChange}
          onExitAuth={handleExitAuth}
        />
        <div
          className={`landing-page-sections ${isAuthOpen ? 'is-hidden' : ''}`}
          aria-hidden={isAuthOpen}
        >
          <StaticOrb />
          <div
            style={{
              position: 'absolute',
              left: '364px',
              top: '938px',
              width: '836px',
              height: '525px',
              borderRadius: '14px',
              overflow: 'hidden',
              pointerEvents: 'none',
              zIndex: 15,
            }}
          >
            <img
              src="/images/dashboard-preview.jpg"
              alt="Accumulate trading journal dashboard preview"
              style={{
                width: '100%',
                height: '100%',
                display: 'block',
                objectFit: 'cover',
                objectPosition: 'center -3px',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 58%, rgba(0, 0, 0, 0.45) 75%, rgba(0, 0, 0, 0.86) 90%, #000000 100%)',
              }}
            />
          </div>
        <h2
          style={{
            position: 'absolute',
            top: '748px',
            left: '485px',
            fontFamily: "'Inter', sans-serif",
            fontWeight: 500,
            fontSize: '53px',
            letterSpacing: '-0.06em',
            lineHeight: '115%',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            background: 'linear-gradient(110deg, #FFFFFF 0%, #999999 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            zIndex: 20,
          }}
        >
          Every Trade Has a Story .
          <br />
          Get to Know Yours .
        </h2>
        <h2
          style={{
            position: 'absolute',
            top: '1646px',
            left: '517.89px',
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 500,
            fontSize: '58.16px',
            letterSpacing: '-0.09em',
            lineHeight: '55.6px',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(180, 180, 180, 0.98) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            paddingBottom: '0.2em',
            zIndex: 20,
          }}
        >
          Your habits leave clues.
        </h2>
        <div
          style={{
            position: 'absolute',
            top: '1701.6px',
            left: '507.89px',
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 500,
            fontSize: '58.16px',
            letterSpacing: '-0.09em',
            lineHeight: '55.6px',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(180, 180, 180, 0.98) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            paddingBottom: '0.2em',
            zIndex: 20,
          }}
        >
          Learn to recognize them.
        </div>
        <p
          style={{
            position: 'absolute',
            top: '1784.62px',
            left: '551.98px',
            fontFamily: "'Inter', sans-serif",
            fontWeight: 500,
            fontSize: '13.61px',
            letterSpacing: '0.03em',
            lineHeight: '1.35',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            color: '#C7C4BE',
            margin: 0,
            zIndex: 20,
          }}
        >
          Capture emotion behind trade and whether you followed your plan.
          <br />
          Over time, those notes can help reveal patterns in your decision-making.
        </p>
        <DashboardCards />
        <div
          style={{
            position: 'absolute',
            top: '2482px',
            left: '226px',
            fontFamily: "'Inter', sans-serif",
            fontWeight: 500,
            fontSize: '13.35px',
            letterSpacing: '0.2em',
            color: '#C7C4BE',
            whiteSpace: 'nowrap',
            margin: 0,
            zIndex: 20,
          }}
        >
          STRATEGY PLAYBOOKS
        </div>
        <h2
          style={{
            position: 'absolute',
            top: '2530px',
            left: '225px',
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 500,
            fontSize: '51.25px',
            letterSpacing: '-0.09em',
            lineHeight: '49px',
            textAlign: 'left',
            whiteSpace: 'nowrap',
            background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(180, 180, 180, 0.98) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            boxSizing: 'content-box',
            paddingRight: '0.15em',
            paddingBottom: '0.2em',
            zIndex: 20,
          }}
        >
          Find the setups
          <br />
          worth repeating.
        </h2>
        <p
          style={{
            position: 'absolute',
            top: '2659.72px',
            left: '226px',
            fontFamily: "'Inter', sans-serif",
            fontWeight: 500,
            fontSize: '12px',
            letterSpacing: '0.03em',
            lineHeight: '149.2%',
            textAlign: 'left',
            whiteSpace: 'nowrap',
            color: '#C7C4BE',
            margin: 0,
            zIndex: 20,
          }}
        >
          Group trades by setup and compare the outcomes. See win rate, profit
          <br />
          factor and net P&amp;L together, so your review is based on evidence
          <br />
          rather then memory.
        </p>
        <button
          type="button"
          tabIndex={isAuthOpen ? -1 : 0}
          style={{
            position: 'absolute',
            left: '225px',
            top: '2754px',
            width: '174px',
            height: '48.5px',
            backgroundColor: '#000000',
            border: '1px solid #EABB6E',
            borderRadius: '999px',
            padding: 0,
            outline: 'none',
            cursor: 'pointer',
            zIndex: 20,
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: '16px',
              left: '40.5px',
              fontFamily: "'Sansation', sans-serif",
              fontWeight: 400,
              fontSize: '16.55px',
              letterSpacing: '0em',
              lineHeight: 1,
              background: 'linear-gradient(90deg, #EABB6E 0%, #C2C2C2 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              whiteSpace: 'nowrap',
            }}
          >
            Dashboard
          </span>
        </button>
        <StrategyComparisonCard />
        <Mt5IntegrationCard />
        <FinalGlowOrb />
        <h2
          style={{
            position: 'absolute',
            top: '3414px',
            left: '589px',
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 500,
            fontSize: '58.5px',
            letterSpacing: '-0.09em',
            lineHeight: '55.9px',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(180, 180, 180, 0.98) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            boxSizing: 'content-box',
            paddingRight: '0.15em',
            paddingBottom: '0.2em',
            zIndex: 20,
          }}
        >
          Ready to know
        </h2>
        <div
          style={{
            position: 'absolute',
            top: '3469.9px',
            left: '606px',
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 500,
            fontSize: '58.5px',
            letterSpacing: '-0.09em',
            lineHeight: '55.9px',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(180, 180, 180, 0.98) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            boxSizing: 'content-box',
            paddingRight: '0.15em',
            paddingBottom: '0.2em',
            zIndex: 20,
          }}
        >
          your trading?
        </div>
        <p
          style={{
            position: 'absolute',
            top: '3541.5px',
            left: '664px',
            fontFamily: "'Inter', sans-serif",
            fontWeight: 500,
            fontSize: '14.23px',
            letterSpacing: '0.06em',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            color: '#C7C4BE',
            margin: 0,
            zIndex: 20,
          }}
        >
          Join the early access list.
        </p>
        <button
          type="button"
          className="cta-create-account-btn"
          onClick={() => handleOpenAuth('signup')}
          tabIndex={isAuthOpen ? -1 : 0}
        >
          Create Account
        </button>
        <Footer />
        </div>
      </div>
      <WatchTutorial />
    </div>
  )
}

export default LandingPage
