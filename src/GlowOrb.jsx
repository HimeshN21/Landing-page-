import { useEffect } from 'react'
import { motion, useMotionValue, useMotionTemplate, animate } from 'framer-motion'

/*
  Values matched against the reference recording (viewport 1534 × 742 CSS px).
  Phase 1 (current): top 194.8px, left 546.8px, #EFCDC0 → #D08523
  Phase 2:           top 447.1px, left 567.8px, #F4F6FA → #CE975C
  Phase 3:           top 421.1px, left 858.8px, #F5D4A4 → #CD914C
*/

const PHASES = [
  { top: '194.8px', left: '546.8px', colorTop: '#EFCDC0', colorBottom: '#D08523' },
  { top: '447.1px', left: '567.8px', colorTop: '#F4F6FA', colorBottom: '#CE975C' },
  { top: '421.1px', left: '858.8px', colorTop: '#F5D4A4', colorBottom: '#CD914C' },
]

function GlowOrb() {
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
        width: '155.8px',
        height: '209.6px',
        borderRadius: '50%',
        background,
        filter: 'blur(52.1px)',
        opacity: 0.6,
      }}
    />
  )
}

export default GlowOrb
