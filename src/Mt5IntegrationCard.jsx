const CONNECTION_DOTS = Array.from({ length: 18 }, (_, i) => Number((13 + (i * 182) / 17).toFixed(2)))

function Mt5IntegrationCard() {
  return (
    <div
      className="mt5-integration-card"
      style={{
        position: 'absolute',
        left: '225px',
        top: '2892px',
        width: '1154px',
        height: '342.19px',
        borderRadius: '17.86px',
        background: '#101010',
        border: '0.66px solid #1F1F1F',
        zIndex: 20,
      }}
    >
      {/* Left section — Heading & Description */}
      <div
        style={{
          position: 'absolute',
          left: '64px',
          top: '68px',
        }}
      >
        <h3
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 500,
            fontSize: '53.76px',
            letterSpacing: '-0.09em',
            lineHeight: '51.4px',
            margin: 0,
            whiteSpace: 'nowrap',
            background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(180, 180, 180, 0.98) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            paddingRight: '0.15em',
            paddingBottom: '0.15em',
          }}
        >
          Directly connect
          <br />
          to{' '}
          <span
            style={{
              WebkitTextFillColor: '#E8BF6D',
              color: '#E8BF6D',
            }}
          >
            MT5
          </span>
        </h3>

        <p
          style={{
            marginTop: '16px',
            marginBottom: 0,
            fontFamily: "'Inter', sans-serif",
            fontWeight: 500,
            fontSize: '13.2px',
            letterSpacing: '0.03em',
            lineHeight: '152%',
            color: '#C7C4BE',
            whiteSpace: 'nowrap',
          }}
        >
          Secure, read-only connection. We import
          <br />
          your trades automatically so you can focus
          <br />
          on improving.
        </p>
      </div>

      {/* Right section — MT5 Connection Illustration */}
      <div
        style={{
          position: 'absolute',
          left: '614px',
          top: '105px',
          width: '456px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Left MT5 Box */}
          <div
            style={{
              width: '124px',
              height: '130px',
              borderRadius: '23px',
              border: '1px solid rgba(232, 191, 109, 0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontWeight: 500,
                fontSize: '36px',
                letterSpacing: '-0.04em',
                color: '#E8BF6D',
                lineHeight: 1,
              }}
            >
              MT5
            </span>
          </div>

          {/* Dotted Gold Connection Line + Center Circular Indicator */}
          <svg
            width="208"
            height="24"
            viewBox="0 0 208 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ flexShrink: 0 }}
          >
            {CONNECTION_DOTS.map((cx) => (
              <circle key={`dot-${cx}`} cx={cx} cy="12" r="1.45" fill="#E8BF6D" />
            ))}
            <g className="mt5-sync-dot">
              <circle className="mt5-sync-dot-mask" cx="104" cy="12" r="12" fill="#101010" />
              <circle
                className="mt5-sync-dot-ring"
                cx="104"
                cy="12"
                r="7.5"
                stroke="#E8BF6D"
                strokeWidth="1.25"
                fill="none"
              />
            </g>
          </svg>

          {/* Right ACCUMULATE A/C Box */}
          <div
            style={{
              width: '124px',
              height: '130px',
              borderRadius: '23px',
              border: '1px solid rgba(232, 191, 109, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontWeight: 500,
                fontSize: '12.5px',
                letterSpacing: '0.02em',
                color: '#E8BF6D',
                lineHeight: 1.2,
              }}
            >
              ACCUMULATE
            </span>
            <span
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontWeight: 500,
                fontSize: '13.5px',
                letterSpacing: '0.02em',
                color: '#E8BF6D',
                lineHeight: 1.2,
              }}
            >
              A/C
            </span>
          </div>
        </div>

        {/* AUTOMATIC SYNC Label */}
        <div
          style={{
            marginTop: '12px',
            textAlign: 'center',
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 500,
            fontSize: '12.5px',
            letterSpacing: '0.03em',
            color: '#E8BF6D',
          }}
        >
          AUTOMATIC SYNC
        </div>
      </div>
    </div>
  )
}

export default Mt5IntegrationCard
