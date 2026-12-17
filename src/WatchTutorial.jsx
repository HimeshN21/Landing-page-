import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import GlowOrb from './GlowOrb'
import GlowOrb2 from './GlowOrb2'
import GlowOrb3 from './GlowOrb3'
import StripeOverlay from './StripeOverlay'

function WatchTutorial() {
  // 'idle' | 'fading' | 'open'
  const [stage, setStage] = useState('idle')

  useEffect(() => {
    if (stage === 'idle') return

    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'

    let timerId
    if (stage === 'fading') {
      timerId = window.setTimeout(() => {
        setStage('open')
      }, 1300)
    }

    return () => {
      if (timerId) window.clearTimeout(timerId)
      document.documentElement.style.overflow = prevOverflow
    }
  }, [stage])

  const handleOpen = () => {
    if (stage === 'idle') {
      setStage('fading')
    }
  }

  return (
    <>
      {/* Persistent Bottom-Right Watch Tutorial Button */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Watch Tutorial"
        style={{
          position: 'fixed',
          right: '26px',
          bottom: '75px',
          width: '174px',
          height: '48px',
          borderRadius: '999px',
          background: '#000000',
          border: '1px solid #675C49',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          padding: 0,
          cursor: 'pointer',
          outline: 'none',
          zIndex: 100,
        }}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 17 17"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ flexShrink: 0 }}
        >
          <circle cx="8.5" cy="8.5" r="7.2" stroke="#E3BC7A" strokeWidth="1.35" />
          <polygon
            points="7.1,5.6 11.7,8.5 7.1,11.4"
            stroke="#E3BC7A"
            strokeWidth="1.25"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 400,
            fontSize: '14.5px',
            letterSpacing: '-0.01em',
            lineHeight: 1,
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ color: '#E3BC7A' }}>Watch</span>{' '}
          <span style={{ color: '#C4C4C4' }}>Tutorial</span>
        </span>
      </button>

      {/* Full-Viewport Cinematic Fade Curtain & Tutorial Opening Interface */}
      {stage !== 'idle' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            background: '#000000',
            overflow: 'hidden',
            zIndex: 200,
          }}
        >
          {stage === 'open' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                background: '#000000',
              }}
            >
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
            </motion.div>
          )}
        </motion.div>
      )}
    </>
  )
}

export default WatchTutorial
