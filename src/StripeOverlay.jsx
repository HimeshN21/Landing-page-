/*
  Static decorative stripe overlay — 13 vertical rectangles
  Each: 73.15px wide × 710px tall, edge-to-edge, no gaps
  Gradient per stripe: 90deg  #737373 0% → #080101 68% → #D9D9D9 100%
  30% opacity, mix-blend-mode: overlay
  Positioned at left 191.45px, top 0px inside the canvas (stripe edges aligned to the reference)
*/

function StripeOverlay() {
  const stripeWidth = 73.15
  const stripeCount = 13
  const totalWidth = stripeWidth * stripeCount // 950.95px

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: '191.45px',
        width: `${totalWidth}px`,
        height: '710px',
        opacity: 0.3,
        mixBlendMode: 'overlay',
        background: `repeating-linear-gradient(
          90deg,
          #737373 0px,
          #080101 ${stripeWidth * 0.68}px,
          #D9D9D9 ${stripeWidth}px
        )`,
        pointerEvents: 'none',
        zIndex: 10,
      }}
    />
  )
}

export default StripeOverlay
