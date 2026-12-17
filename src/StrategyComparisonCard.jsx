import { useEffect, useRef } from 'react'

const STRATEGIES = [
  {
    name: 'Quasimodo level (QML)',
    winRate: '87%',
    profitFactor: '+$15421',
    wrapWidth: 'none',
  },
  {
    name: 'Trend Joining level 1(T.J.L1)',
    winRate: '64%',
    profitFactor: '+$3299',
    wrapWidth: 'none',
  },
  {
    name: 'Double Change of Character',
    winRate: '72%',
    profitFactor: '+$4571',
    wrapWidth: '130px',
  },
  {
    name: 'Order Block',
    winRate: '65%',
    profitFactor: '+$2453',
    wrapWidth: 'none',
  },
  {
    name: 'Fair Value Gap',
    winRate: '76%',
    profitFactor: '+$1456',
    wrapWidth: 'none',
  },
  {
    name: 'SMT Divergence',
    winRate: '81%',
    profitFactor: '+$3462',
    wrapWidth: 'none',
  },
  {
    name: 'Extreme Support',
    winRate: '61%',
    profitFactor: '+$1145',
    wrapWidth: 'none',
  },
]

// One full pass through all seven strategies
const SCROLL_CYCLE_MS = 14000
// Gentle ramp-up so the list eases into its constant scrolling speed
const SCROLL_RAMP_MS = 700
const RETURN_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'

// Soft top/bottom edge fade so rows glide in and out of the clipped viewport
const VIEWPORT_FADE_MASK =
  'linear-gradient(to bottom, transparent 0px, #000000 14px, #000000 calc(100% - 22px), transparent 100%)'

function getTranslateY(element) {
  const transform = window.getComputedStyle(element).transform
  if (!transform || transform === 'none') return 0
  const matrix = new DOMMatrixReadOnly(transform)
  return matrix.m42
}

function StrategyRow({ row }) {
  return (
    <div
      style={{
        padding: '35px 0 12px',
        borderBottom: '1px solid #1F1F1F',
      }}
    >
      {/* Column Headings */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '220px 130px 1fr',
          alignItems: 'center',
          marginBottom: '8px',
          fontSize: '8.5px',
          fontWeight: 500,
          letterSpacing: '0.07em',
          color: '#6E6B66',
        }}
      >
        <span style={{ textAlign: 'left' }}>STRATEGY</span>
        <span style={{ textAlign: 'center' }}>WIN RATE</span>
        <span style={{ textAlign: 'left', paddingLeft: '68px' }}>PROFIT FACTOR</span>
      </div>

      {/* Row Values */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '220px 130px 1fr',
          alignItems: 'start',
          fontSize: '12.5px',
          fontWeight: 500,
          lineHeight: '1.35',
          color: '#C7C4BE',
        }}
      >
        <div style={{ textAlign: 'left', maxWidth: row.wrapWidth }}>{row.name}</div>
        <div style={{ textAlign: 'center' }}>{row.winRate}</div>
        <div style={{ textAlign: 'left', paddingLeft: '68px' }}>{row.profitFactor}</div>
      </div>
    </div>
  )
}

function StrategyComparisonCard() {
  const trackRef = useRef(null)
  const listRef = useRef(null)
  const animationRef = useRef(null)
  const rampFrameRef = useRef(0)
  const returnCleanupRef = useRef(null)

  const cancelRamp = () => {
    if (rampFrameRef.current) {
      window.cancelAnimationFrame(rampFrameRef.current)
      rampFrameRef.current = 0
    }
  }

  const cancelReturn = () => {
    if (returnCleanupRef.current) {
      returnCleanupRef.current()
      returnCleanupRef.current = null
    }
  }

  const handleMouseEnter = () => {
    const track = trackRef.current
    const list = listRef.current
    if (!track || !list || typeof track.animate !== 'function') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    if (animationRef.current) return

    const listHeight = list.getBoundingClientRect().height
    if (!listHeight) return

    // Resume seamlessly from wherever a previous return transition currently is
    const currentY = getTranslateY(track)
    cancelReturn()
    track.style.transition = 'none'

    const normalizedOffset = ((-currentY % listHeight) + listHeight) % listHeight

    const animation = track.animate(
      [{ transform: 'translateY(0px)' }, { transform: `translateY(${-listHeight}px)` }],
      { duration: SCROLL_CYCLE_MS, iterations: Infinity, easing: 'linear' }
    )
    animation.currentTime = (normalizedOffset / listHeight) * SCROLL_CYCLE_MS
    animation.playbackRate = 0
    track.style.transform = ''
    animationRef.current = animation

    // Ease playback speed from 0 to full for a refined, non-mechanical start
    const rampStart = performance.now()
    const step = (now) => {
      if (animationRef.current !== animation) return
      const progress = Math.min((now - rampStart) / SCROLL_RAMP_MS, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      animation.playbackRate = Math.max(eased, 0.001)
      if (progress < 1) {
        rampFrameRef.current = window.requestAnimationFrame(step)
      } else {
        animation.playbackRate = 1
        rampFrameRef.current = 0
      }
    }
    rampFrameRef.current = window.requestAnimationFrame(step)
  }

  const handleMouseLeave = () => {
    const track = trackRef.current
    const list = listRef.current
    const animation = animationRef.current
    if (!track || !list || !animation) return

    cancelRamp()

    const listHeight = list.getBoundingClientRect().height
    const currentY = getTranslateY(track)

    animation.cancel()
    animationRef.current = null

    // Freeze at the current position before easing back to the top
    track.style.transition = 'none'
    track.style.transform = `translateY(${currentY}px)`

    // Take the shortest path: the end of the loop is visually identical to the start
    const offset = -currentY
    const target = offset > listHeight / 2 ? -listHeight : 0
    const distance = Math.abs(target - currentY)

    if (distance < 0.5) {
      track.style.transform = 'translateY(0px)'
      return
    }

    const duration = Math.min(950, 520 + distance * 1.1)

    // Force reflow so the frozen position is committed before transitioning
    void track.offsetHeight

    track.style.transition = `transform ${duration}ms ${RETURN_EASING}`
    track.style.transform = `translateY(${target}px)`

    const finish = () => {
      track.removeEventListener('transitionend', handleTransitionEnd)
      window.clearTimeout(fallbackId)
      track.style.transition = 'none'
      track.style.transform = 'translateY(0px)'
      returnCleanupRef.current = null
    }
    const handleTransitionEnd = (event) => {
      if (event.target === track && event.propertyName === 'transform') finish()
    }
    const fallbackId = window.setTimeout(finish, duration + 80)

    track.addEventListener('transitionend', handleTransitionEnd)
    returnCleanupRef.current = () => {
      track.removeEventListener('transitionend', handleTransitionEnd)
      window.clearTimeout(fallbackId)
    }
  }

  useEffect(() => {
    return () => {
      cancelRamp()
      cancelReturn()
      if (animationRef.current) {
        animationRef.current.cancel()
        animationRef.current = null
      }
    }
  }, [])

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        position: 'absolute',
        left: '716.63px',
        top: '2410.946px',
        width: '662.14px',
        height: '383.77px',
        background:
          'radial-gradient(ellipse 92% 85% at 52% 105%, rgba(125, 108, 32, 0.22) 0%, rgba(125, 108, 32, 0.10) 48%, rgba(125, 108, 32, 0) 100%), #101010',
        border: '1px solid #1F1F1F',
        borderRadius: '18px',
        padding: '32px 38px 24px 40px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: "'Inter', sans-serif",
        color: '#C7C4BE',
        zIndex: 20,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '15px',
          borderBottom: '1px solid #1F1F1F',
        }}
      >
        <span
          style={{
            fontSize: '14.5px',
            fontWeight: 500,
            color: '#D8D5CF',
            letterSpacing: '0.01em',
          }}
        >
          Setup comparison
        </span>
        <span
          style={{
            fontSize: '8.5px',
            fontWeight: 500,
            color: '#6E6B66',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          SAMPLE VIEW
        </span>
      </div>

      {/* Comparison Rows — clipped scrolling viewport */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          WebkitMaskImage: VIEWPORT_FADE_MASK,
          maskImage: VIEWPORT_FADE_MASK,
        }}
      >
        <div
          ref={trackRef}
          style={{
            transform: 'translateY(0px)',
            willChange: 'transform',
          }}
        >
          <div ref={listRef}>
            {STRATEGIES.map((row) => (
              <StrategyRow key={row.name} row={row} />
            ))}
          </div>
          {/* Identical copy used only to create a seamless loop */}
          <div aria-hidden="true">
            {STRATEGIES.map((row) => (
              <StrategyRow key={`loop-${row.name}`} row={row} />
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          fontSize: '9px',
          fontWeight: 400,
          letterSpacing: '0.02em',
          color: '#635F59',
          textAlign: 'left',
          paddingTop: '4px',
        }}
      >
        A visual example of hoe setups can be compared.
      </div>
    </div>
  )
}

export default StrategyComparisonCard
