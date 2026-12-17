function Footer() {
  const linkStyle = {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 400,
    fontSize: '14px',
    color: '#909090',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
  }

  return (
    <footer
      style={{
        position: 'absolute',
        top: '3865px',
        left: 0,
        width: '100%',
        background: '#000000',
        zIndex: 20,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px 36px',
          padding: '32px clamp(24px, 11.7vw, 180px) 45px clamp(24px, 8.2vw, 126px)',
          fontFamily: "'Inter', sans-serif",
          fontWeight: 400,
          fontSize: '14px',
          color: '#909090',
        }}
      >
        <span>© 2025 Trading Journal. All rights reserved.</span>

        <nav
          aria-label="Footer navigation"
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px 36px',
          }}
        >
          <a href="#privacy-policy" onClick={(e) => e.preventDefault()} style={linkStyle}>
            Privacy Policy
          </a>
          <a href="#terms-and-conditions" onClick={(e) => e.preventDefault()} style={linkStyle}>
            Terms &amp; Conditions
          </a>
          <a href="#support" onClick={(e) => e.preventDefault()} style={linkStyle}>
            Support
          </a>
        </nav>
      </div>
    </footer>
  )
}

export default Footer
