function StaticOrb() {
  const bottomFadeMask =
    'linear-gradient(to bottom, #000000 0px, #000000 1280px, rgba(0, 0, 0, 0.85) 1320px, rgba(0, 0, 0, 0.55) 1365px, rgba(0, 0, 0, 0.24) 1405px, rgba(0, 0, 0, 0.06) 1432px, rgba(0, 0, 0, 0) 1450px)'

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '1463px',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 5,
        WebkitMaskImage: bottomFadeMask,
        maskImage: bottomFadeMask,
      }}
    >
      <svg
        width="581.73"
        height="741.64"
        viewBox="0 0 581.73 741.64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: 'absolute',
          left: '344px',
          top: '803px',
          width: '581.73px',
          height: '741.64px',
          transform: 'translate(158.18px, 31.28px) rotate(-69.54deg)',
          overflow: 'visible',
          opacity: 1,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <linearGradient id="staticOrbGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFE063" stopOpacity="1" />
            <stop offset="51%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="100%" stopColor="#FF9010" stopOpacity="1" />
          </linearGradient>
          <filter
            id="staticOrbBlur"
            x="-60%"
            y="-60%"
            width="220%"
            height="220%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="42" />
          </filter>
        </defs>
        <path
          d="M12 18 C75 4, 165 4, 226 10 C255 32, 275 68, 312 66 C355 64, 395 14, 428 16 C456 18, 468 58, 476 125 C488 220, 494 315, 488 405 C484 468, 520 538, 558 618 C578 662, 580 715, 540 734 C480 744, 375 732, 285 712 C232 700, 196 686, 178 708 C170 718, 176 692, 194 645 C224 565, 248 465, 266 368 C272 348, 290 335, 288 310 C285 268, 245 224, 182 175 C120 126, 48 80, 14 45 C4 34, 4 21, 12 18 Z"
          fill="url(#staticOrbGrad)"
          filter="url(#staticOrbBlur)"
        />
      </svg>
    </div>
  )
}

export default StaticOrb
