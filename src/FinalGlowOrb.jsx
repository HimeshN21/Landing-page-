function FinalGlowOrb() {
  return (
    <svg
      width="713.15"
      height="282.86"
      viewBox="0 0 713.15 282.86"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        position: 'absolute',
        left: '412.52px',
        top: '3356px',
        width: '713.15px',
        height: '282.86px',
        overflow: 'visible',
        pointerEvents: 'none',
        zIndex: 5,
      }}
    >
      <defs>
        <filter
          id="finalGlowOrbBlur"
          filterUnits="userSpaceOnUse"
          x="-650"
          y="-650"
          width="2015"
          height="1585"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="180" />
        </filter>
        <linearGradient
          id="finalGlowOrbFadeGrad"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="240"
          x2="0"
          y2="505"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="15%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.79" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.58" />
          <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="75%" stopColor="#FFFFFF" stopOpacity="0.15" />
          <stop offset="88%" stopColor="#FFFFFF" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <mask
          id="finalGlowOrbFadeMask"
          maskUnits="userSpaceOnUse"
          x="-650"
          y="-650"
          width="2015"
          height="1585"
        >
          <rect
            x="-650"
            y="-650"
            width="2015"
            height="1585"
            fill="url(#finalGlowOrbFadeGrad)"
          />
        </mask>
      </defs>
      <g mask="url(#finalGlowOrbFadeMask)">
        <path
          d="M3 183 C16 146, 132 46, 186 46 C198 46, 203 53, 205 62 C330 38, 520 2, 635 2 C690 2, 713 14, 712 32 C706 78, 548 188, 402 272 C388 282, 412 284, 428 276 C442 269, 434 256, 422 236 C405 208, 393 176, 391 148 C389 131, 374 124, 350 125 C280 128, 115 198, 26 196 C8 196, 2 190, 3 183 Z"
          fill="#DDB231"
          fillOpacity="0.61"
          filter="url(#finalGlowOrbBlur)"
        />
      </g>
    </svg>
  )
}

export default FinalGlowOrb
