import { useEffect } from 'react'
import { motion, useMotionValue, useMotionTemplate, animate } from 'framer-motion'

/*
  Phase 1 (current): top 153px, left 814px, #FFFFFF → #FFC779
  Phase 2:           top 284px, left 876px, #FFFFFF → #FF9500
  Phase 3:           top 90px,  left 792px, #FFFFFF → #FFFFFF
*/

const PHASES = [
  { top: '225.6px', left: '799.1px', colorTop: '#FFEDD7', colorBottom: '#F1B46D' },
  { top: '340.8px', left: '827.2px', colorTop: '#F6DBB4', colorBottom: '#F98908' },
  { top: '179.9px', left: '808.2px', colorTop: '#FFFFFF', colorBottom: '#FFFFFF' },
]

function GlowOrb2() {
  const top = useMotionValue(PHASES[0].top)
  const left = useMotionValue(PHASES[0].left)
  const colorTop = useMotionValue(PHASES[0].colorTop)
  const colorBottom = useMotionValue(PHASES[0].colorBottom)

  const background = useMotionTemplate`linear-gradient(180deg, ${colorTop} 0%, ${colorBottom} 100%)`

  useEffect(() => {
    let cancelled = false
    const transition = { duration: 2.5, ease: 'easeOut', delay: 0.001 }

    async function runPhase(phase) {
      const controls = [
        animate(top, phase.top, transition),
        animate(left, phase.left, transition),
        animate(colorTop, phase.colorTop, transition),
        animate(colorBottom, phase.colorBottom, transition),
      ]
      await Promise.all(controls.map(c => c.finished ?? c))
    }

    async function loop() {
      while (!cancelled) {
        await runPhase(PHASES[1])
        if (cancelled) break
        await runPhase(PHASES[2])
        if (cancelled) break
        await runPhase(PHASES[0])
      }
    }
    loop()
    return () => { cancelled = true }
  }, [])

  return (
    <motion.div
      style={{
        position: 'absolute',
        top,
        left,
        width: '205.5px',
        height: '214.9px',
        borderRadius: '50%',
        background,
        filter: 'blur(56.5px)',
        opacity: 0.74,
      }}
    />
  )
}

export default GlowOrb2
