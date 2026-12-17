import { useEffect } from 'react'
import { motion, useMotionValue, useMotionTemplate, animate } from 'framer-motion'

/*
  Phase 1 (current): top 357px, left 639px, #FFE063 → #FFFFFF (51%) → #FF9010
  Phase 2:           top 158px, left 544px, #FFA909 → #FFFFFF (50%) → #FFFFFF
  Phase 3:           top 265px, left 475px, #FFE063 → #F79FFF (50%) → #27F1FF
*/

const PHASES = [
  { top: '391.1px', left: '644.8px', colorTop: '#FFE182', colorMid: '#FFF5D4', colorBottom: '#F88C3D' },
  { top: '201.6px', left: '568.7px', colorTop: '#F0A311', colorMid: '#F5FFF8', colorBottom: '#E7E7E7' },
  { top: '288px',   left: '561.4px', colorTop: '#CD9939', colorMid: '#EEB2FF', colorBottom: '#44E3F9' },
]

function GlowOrb3() {
  const top = useMotionValue(PHASES[0].top)
  const left = useMotionValue(PHASES[0].left)
  const colorTop = useMotionValue(PHASES[0].colorTop)
  const colorMid = useMotionValue(PHASES[0].colorMid)
  const colorBottom = useMotionValue(PHASES[0].colorBottom)

  const background = useMotionTemplate`linear-gradient(180deg, ${colorTop} 0%, ${colorMid} 50%, ${colorBottom} 100%)`

  useEffect(() => {
    let cancelled = false
    const transition = { duration: 2.5, ease: 'easeOut', delay: 0.001 }

    async function runPhase(phase) {
      const controls = [
        animate(top, phase.top, transition),
        animate(left, phase.left, transition),
        animate(colorTop, phase.colorTop, transition),
        animate(colorMid, phase.colorMid, transition),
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
        width: '222.2px',
        height: '192.8px',
        borderRadius: '50%',
        background,
        filter: 'blur(57.3px)',
        opacity: 0.82,
      }}
    />
  )
}

export default GlowOrb3
