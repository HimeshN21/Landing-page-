import { useState, useEffect, useRef } from 'react'

const TOTAL_TRADES = 173

const RULES = [
  {
    title: 'Plan followed',
    desc: 'Did you follow your trading plan?',
    pct: 81,
    baseFollowed: 141,
    followed: '141 (81%)',
    reviewable: '32',
    titleColor: '#DEDDD9',
    titleSize: '11px',
    steps: [104, 158, 118, 149, 97, 141],
    moveMs: 1520,
    startDelay: 0,
  },
  {
    title: 'Setup recorded',
    desc: 'Did you record the setup before entry?',
    pct: 74,
    baseFollowed: 128,
    followed: '128 (74%)',
    reviewable: '45',
    titleColor: '#DEDDD0',
    titleSize: '11px',
    descMaxWidth: '154px',
    steps: [154, 92, 138, 83, 147, 128],
    moveMs: 1700,
    startDelay: 320,
  },
  {
    title: 'Emotion tagged',
    desc: 'Did you tag your emotion?',
    pct: 94,
    baseFollowed: 162,
    followed: '162 (94%)',
    reviewable: '11',
    titleColor: '#DEDDD0',
    titleSize: '11px',
    steps: [121, 146, 108, 166, 132, 162],
    moveMs: 1610,
    startDelay: 640,
  },
  {
    title: 'Plan followed',
    desc: 'Did you follow your risk management rules?',
    pct: 79,
    baseFollowed: 136,
    followed: '136 (79%)',
    reviewable: '37',
    titleColor: '#DEDDD0',
    titleSize: '11px',
    descMaxWidth: '162px',
    steps: [161, 109, 145, 95, 152, 136],
    moveMs: 1790,
    startDelay: 200,
  },
]

const TAG_ROWS = [
  [
    { label: 'FOMO', width: '76px', index: 0 },
    { label: 'Revenge', width: '84px', index: 1 },
    { label: 'Impatience', width: '92px', index: 2 },
  ],
  [
    { label: 'Focused', width: '84px', index: 3 },
    { label: 'MISPRICED ORDER', width: '129px', index: 4 },
  ],
]

const TOTAL_TAGS = 5

function DashboardCards() {
  const [isLabelCardHovered, setIsLabelCardHovered] = useState(false)
  const [activeTagIndex, setActiveTagIndex] = useState(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  const barFillRefs = useRef([])
  const followedTextRefs = useRef([])
  const reviewableTextRefs = useRef([])
  const processRafsRef = useRef([])
  const processTimersRef = useRef([])
  const processSessionRef = useRef(0)
  const isProcessHoveredRef = useRef(false)
  const processValuesRef = useRef(RULES.map((r) => r.baseFollowed))
  const processLastIntsRef = useRef(RULES.map((r) => r.baseFollowed))

  const applyProcessRowDOM = (idx, followedFloat, exactRest = false) => {
    const rule = RULES[idx]
    const barEl = barFillRefs.current[idx]
    const followedEl = followedTextRefs.current[idx]
    const reviewableEl = reviewableTextRefs.current[idx]

    if (barEl) {
      const pctWidth = exactRest ? rule.pct : (followedFloat / TOTAL_TRADES) * 100
      barEl.style.width = `${pctWidth.toFixed(2)}%`
    }

    const followedInt = exactRest ? rule.baseFollowed : Math.round(followedFloat)
    if (processLastIntsRef.current[idx] !== followedInt || exactRest) {
      processLastIntsRef.current[idx] = followedInt
      const pctInt =
        followedInt === rule.baseFollowed
          ? rule.pct
          : Math.round((followedInt / TOTAL_TRADES) * 100)
      const reviewableInt = TOTAL_TRADES - followedInt

      if (followedEl) {
        followedEl.textContent = `${followedInt} (${pctInt}%)`
      }
      if (reviewableEl) {
        reviewableEl.textContent = String(reviewableInt)
      }
    }
  }

  const stopProcessAnimation = () => {
    processSessionRef.current += 1
    for (let i = 0; i < processRafsRef.current.length; i++) {
      if (processRafsRef.current[i]) {
        window.cancelAnimationFrame(processRafsRef.current[i])
      }
    }
    for (let i = 0; i < processTimersRef.current.length; i++) {
      if (processTimersRef.current[i]) {
        window.clearTimeout(processTimersRef.current[i])
      }
    }
    processRafsRef.current = []
    processTimersRef.current = []
  }

  const handleProcessCardEnter = () => {
    if (prefersReducedMotion || isProcessHoveredRef.current) return
    isProcessHoveredRef.current = true
    stopProcessAnimation()

    const sessionId = processSessionRef.current
    const HOLD_MS = 1000
    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

    const runRowStep = (rowIdx, stepIdx) => {
      if (processSessionRef.current !== sessionId) return

      const rule = RULES[rowIdx]
      const fromVal = processValuesRef.current[rowIdx]
      const toVal = rule.steps[stepIdx]
      const duration = rule.moveMs
      const startTime = performance.now()

      const tick = (now) => {
        if (processSessionRef.current !== sessionId) return

        const t = Math.min((now - startTime) / duration, 1)
        const value = fromVal + (toVal - fromVal) * easeInOutCubic(t)
        processValuesRef.current[rowIdx] = value
        applyProcessRowDOM(rowIdx, value, false)

        if (t < 1) {
          processRafsRef.current[rowIdx] = window.requestAnimationFrame(tick)
          return
        }

        // Transition complete: settle strictly on exact target, stop rAF, then hold 500ms
        processRafsRef.current[rowIdx] = 0
        processValuesRef.current[rowIdx] = toVal
        applyProcessRowDOM(rowIdx, toVal, toVal === rule.baseFollowed)

        const nextStepIdx = (stepIdx + 1) % rule.steps.length
        processTimersRef.current[rowIdx] = window.setTimeout(() => {
          processTimersRef.current[rowIdx] = 0
          runRowStep(rowIdx, nextStepIdx)
        }, HOLD_MS)
      }

      processRafsRef.current[rowIdx] = window.requestAnimationFrame(tick)
    }

    RULES.forEach((rule, rowIdx) => {
      if (rule.startDelay === 0) {
        runRowStep(rowIdx, 0)
      } else {
        processTimersRef.current[rowIdx] = window.setTimeout(() => {
          processTimersRef.current[rowIdx] = 0
          runRowStep(rowIdx, 0)
        }, rule.startDelay)
      }
    })
  }

  const handleProcessCardLeave = () => {
    isProcessHoveredRef.current = false
    stopProcessAnimation()

    const sessionId = processSessionRef.current
    const startValues = [...processValuesRef.current]
    const needsReturn = startValues.some(
      (val, i) => Math.abs(val - RULES[i].baseFollowed) > 0.02
    )

    if (!needsReturn || prefersReducedMotion) {
      for (let i = 0; i < RULES.length; i++) {
        processValuesRef.current[i] = RULES[i].baseFollowed
        applyProcessRowDOM(i, RULES[i].baseFollowed, true)
      }
      return
    }

    const startTime = performance.now()
    const RESET_MS = 650

    const tickReset = (now) => {
      if (processSessionRef.current !== sessionId) return

      const progress = Math.min((now - startTime) / RESET_MS, 1)
      const eased = 1 - Math.pow(1 - progress, 3)

      for (let i = 0; i < RULES.length; i++) {
        const target = RULES[i].baseFollowed
        const val = startValues[i] + (target - startValues[i]) * eased
        processValuesRef.current[i] = val
        applyProcessRowDOM(i, val, progress === 1)
      }

      if (progress < 1) {
        processRafsRef.current[0] = window.requestAnimationFrame(tickReset)
      } else {
        processRafsRef.current[0] = 0
      }
    }

    processRafsRef.current[0] = window.requestAnimationFrame(tickReset)
  }

  useEffect(() => {
    return () => stopProcessAnimation()
  }, [])

  useEffect(() => {
    if (prefersReducedMotion) {
      stopProcessAnimation()
      for (let i = 0; i < RULES.length; i++) {
        processValuesRef.current[i] = RULES[i].baseFollowed
        applyProcessRowDOM(i, RULES[i].baseFollowed, true)
      }
    }
  }, [prefersReducedMotion])

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = (event) => setPrefersReducedMotion(event.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    if (!isLabelCardHovered || prefersReducedMotion) {
      setActiveTagIndex(0)
      return undefined
    }

    let intervalId
    const startTimeoutId = window.setTimeout(() => {
      setActiveTagIndex((prev) => (prev + 1) % TOTAL_TAGS)
      intervalId = window.setInterval(() => {
        setActiveTagIndex((prev) => (prev + 1) % TOTAL_TAGS)
      }, 1100)
    }, 420)

    return () => {
      window.clearTimeout(startTimeoutId)
      if (intervalId) window.clearInterval(intervalId)
    }
  }, [isLabelCardHovered, prefersReducedMotion])

  return (
    <>
      {/* Left Card — Check your process */}
      <div
        onMouseEnter={handleProcessCardEnter}
        onMouseLeave={handleProcessCardLeave}
        style={{
          position: 'absolute',
          left: '225px',
          top: '1872.96px',
          width: '751.36px',
          height: '435.49px',
          background:
            'radial-gradient(ellipse 65% 80% at 57% 0%, rgba(110, 100, 30, 0.17) 0%, rgba(110, 100, 30, 0.09) 40%, rgba(110, 100, 30, 0) 100%), #101010',
          border: '1px solid #1F1F1F',
          borderRadius: '18px',
          display: 'flex',
          fontFamily: "'Inter', sans-serif",
          color: '#C7C4BE',
          zIndex: 20,
        }}
      >
        {/* Left info column */}
        <div
          style={{
            position: 'relative',
            width: '281.66px',
            flexShrink: 0,
            padding: '47.8px 20px 0 29.64px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Vertical divider */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: '44px',
              height: '342px',
              borderRight: '1px solid #1F1F1F',
            }}
          />

          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: '17.02px',
              letterSpacing: '0.03em',
              lineHeight: '20.5px',
              color: '#C7C4BE',
              whiteSpace: 'nowrap',
            }}
          >
            Check your process
          </div>

          <div
            style={{
              marginTop: '12.3px',
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: '11.79px',
              letterSpacing: '0.03em',
              lineHeight: '186%',
              color: '#C7C4BE',
              whiteSpace: 'nowrap',
            }}
          >
            Record whether the trade followed the
            <br />
            rules you set for yourself.
          </div>

          <div
            style={{
              marginTop: '39px',
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: '11.79px',
              letterSpacing: '0.03em',
              lineHeight: '14.5px',
              color: '#C7C4BE',
              whiteSpace: 'nowrap',
            }}
          >
            Total Trades
          </div>

          <div
            style={{
              marginTop: '20px',
              marginLeft: '7.56px',
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 500,
              fontSize: '81.54px',
              letterSpacing: '-0.09em',
              lineHeight: 1,
              background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(180, 180, 180, 0.98) 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            173
          </div>

          <div
            style={{
              marginTop: '7px',
              marginLeft: '-1px',
              width: '213px',
              borderTop: '1px solid #1F1F1F',
            }}
          />

          <div
            style={{
              marginTop: '46px',
              marginLeft: '-1px',
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: '9.12px',
              letterSpacing: '0.03em',
              lineHeight: '1.5',
              color: '#C7C4BE',
              whiteSpace: 'nowrap',
            }}
          >
            Track how consistently you follow your plan.
            <br />
            Reviewable items help you find leaks and improve.
          </div>
        </div>

        {/* Right rules table */}
        <div
          style={{
            flex: 1,
            padding: '73.38px 25.5px 0 16.53px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Column headings */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '174px 108px 82px 1fr',
              alignItems: 'center',
              paddingBottom: '10px',
            }}
          >
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
                fontSize: '9.63px',
                letterSpacing: '0.03em',
                lineHeight: '11px',
                color: '#C7C4BE',
                whiteSpace: 'nowrap',
              }}
            >
              YOUR RULES
            </span>
            <span />
            <span
              style={{
                paddingLeft: '10px',
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
                fontSize: '9.63px',
                letterSpacing: '0.03em',
                lineHeight: '11px',
                color: '#EABB6E',
                whiteSpace: 'nowrap',
              }}
            >
              FOLLOWED
            </span>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
                fontSize: '9.63px',
                letterSpacing: '0.03em',
                lineHeight: '11px',
                color: '#BAB7B5',
                textAlign: 'center',
                whiteSpace: 'nowrap',
              }}
            >
              REVIEWABLE
            </span>
          </div>

          {RULES.map((rule, idx) => (
            <div
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: '174px 108px 82px 1fr',
                alignItems: 'start',
                padding: idx === RULES.length - 1 ? '16px 0 0' : '17px 0 13px',
                borderTop: '1px solid #1F1F1F',
              }}
            >
              <div style={{ paddingLeft: '1px' }}>
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 500,
                    fontSize: rule.titleSize,
                    letterSpacing: '0.03em',
                    lineHeight: '14px',
                    color: rule.titleColor,
                    marginBottom: '4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {rule.title}
                </div>
                <div
                  style={{
                    maxWidth: rule.descMaxWidth || '166px',
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 500,
                    fontSize: '9.27px',
                    letterSpacing: '0.03em',
                    lineHeight: '14.5px',
                    color: '#909090',
                  }}
                >
                  {rule.desc}
                </div>
              </div>

              <div
                style={{
                  marginTop: '22px',
                  width: '108px',
                  height: '6px',
                  background: '#1F1F1F',
                  borderRadius: '999px',
                  overflow: 'hidden',
                }}
              >
                <div
                  ref={(el) => {
                    barFillRefs.current[idx] = el
                  }}
                  style={{
                    width: `${rule.pct}%`,
                    height: '100%',
                    background: '#FFCF83',
                    borderRadius: '999px',
                  }}
                />
              </div>

              <div
                ref={(el) => {
                  followedTextRefs.current[idx] = el
                }}
                style={{
                  marginTop: '19px',
                  paddingLeft: '19.5px',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 500,
                  fontSize: '9.63px',
                  lineHeight: '12px',
                  color: '#EABB6E',
                  fontVariantNumeric: 'tabular-nums',
                  whiteSpace: 'nowrap',
                }}
              >
                {rule.followed}
              </div>

              <div
                ref={(el) => {
                  reviewableTextRefs.current[idx] = el
                }}
                style={{
                  marginTop: '19px',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 400,
                  fontSize: '10.5px',
                  lineHeight: '12px',
                  color: '#C7C4BE',
                  fontVariantNumeric: 'tabular-nums',
                  textAlign: 'center',
                }}
              >
                {rule.reviewable}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Card — Label the moment */}
      <div
        onMouseEnter={() => setIsLabelCardHovered(true)}
        onMouseLeave={() => setIsLabelCardHovered(false)}
        style={{
          position: 'absolute',
          left: '991.53px',
          top: '1872.96px',
          width: '387.47px',
          height: '435.49px',
          background: '#101010',
          border: '1px solid #1F1F1F',
          borderRadius: '18px',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: "'Inter', sans-serif",
          color: '#C7C4BE',
          zIndex: 20,
        }}
      >
        <div style={{ padding: '35px 24px 0 24px' }}>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: '27px',
              letterSpacing: '-0.03em',
              lineHeight: '30px',
              color: '#E8E8E7',
            }}
          >
            Label the moment
          </div>
          <div
            style={{
              marginTop: '19px',
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: '17.5px',
              letterSpacing: '-0.025em',
              lineHeight: '24.5px',
              color: '#C8C9C6',
            }}
          >
            Tag the behavior or emotion that
            <br />
            best describes the trade
          </div>

          <div
            style={{
              marginTop: '27px',
              marginLeft: '-2px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10.5px',
            }}
          >
            {TAG_ROWS.map((row, rowIdx) => (
              <div
                key={rowIdx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: rowIdx === 0 ? '9px' : '8px',
                }}
              >
                {row.map((tag) => {
                  const isActive = tag.index === activeTagIndex
                  const transitionDelay = isActive ? '60ms' : '0ms'
                  return (
                    <div
                      key={tag.label}
                      style={{
                        width: tag.width,
                        height: '37px',
                        borderRadius: '999px',
                        backgroundColor: isActive ? 'rgba(227, 188, 122, 0.045)' : '#0D0D0D',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: isActive ? '#E3BC7A' : '#222222',
                        color: isActive ? '#E3BC7A' : '#A6A5A6',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 400,
                        fontSize: '10.8px',
                        letterSpacing: '0.01em',
                        lineHeight: 1,
                        whiteSpace: 'nowrap',
                        transition: prefersReducedMotion
                          ? 'none'
                          : `border-color 500ms cubic-bezier(0.22, 1, 0.36, 1) ${transitionDelay}, color 500ms cubic-bezier(0.22, 1, 0.36, 1) ${transitionDelay}, background-color 500ms cubic-bezier(0.22, 1, 0.36, 1) ${transitionDelay}`,
                      }}
                    >
                      {tag.label}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            marginTop: '42.5px',
            borderTop: '1px solid #1F1F1F',
            padding: '24px 24px 0 23.5px',
          }}
        >
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: '25px',
              letterSpacing: '-0.03em',
              lineHeight: '28px',
              color: '#E8E8E7',
            }}
          >
            Why it matters
          </div>
          <div
            style={{
              marginTop: '17px',
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: '11.5px',
              letterSpacing: '-0.01em',
              lineHeight: '16.8px',
              color: '#C5C5C4',
              whiteSpace: 'nowrap',
            }}
          >
            Tagging your emotions helps you spot patterns avoid repeat
            <br />
            mistakes and stay consistent
          </div>
        </div>
      </div>
    </>
  )
}

export default DashboardCards
