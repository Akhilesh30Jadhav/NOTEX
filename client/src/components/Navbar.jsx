import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_LINKS = [
  { name: 'Home', to: '/' },
  { name: 'Materials', to: '/materials' },
  { name: 'About', to: '/about' },
  { name: 'Contact', to: '/contact' },
];


export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (to) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  return (
    <>
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: scrolled
          ? 'rgba(9, 9, 11, 0.92)'
          : 'rgba(9, 9, 11, 0.7)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(39, 39, 42, 0.6)',
        transition: 'background 0.3s ease',
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 1.5rem',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}>

          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.625rem', flexShrink: 0 }}>
            <div style={{
              width: '32px', height: '32px',
              background: 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)',
              borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: '13px', color: '#fff',
              letterSpacing: '-0.02em',
            }}>
              NX
            </div>
            <span style={{
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '1rem',
              letterSpacing: '-0.01em',
            }}>
              NOTEX
            </span>
          </Link>

          {/* Desktop Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flex: 1, justifyContent: 'center' }}
               className="desktop-nav">
            {NAV_LINKS.map(({ name, to }) => (
              <Link
                key={to}
                to={to}
                style={{
                  padding: '0.375rem 0.875rem',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: isActive(to) ? '#ffffff' : '#a1a1aa',
                  background: isActive(to) ? 'rgba(129, 140, 248, 0.12)' : 'transparent',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={e => {
                  if (!isActive(to)) {
                    e.currentTarget.style.color = '#ffffff';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive(to)) {
                    e.currentTarget.style.color = '#a1a1aa';
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                {name}
              </Link>
            ))}

            {user && (
              <Link
                to="/profile"
                style={{
                  padding: '0.375rem 0.875rem',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: isActive('/profile') ? '#ffffff' : '#a1a1aa',
                  background: isActive('/profile') ? 'rgba(129, 140, 248, 0.12)' : 'transparent',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={e => {
                  if (!isActive('/profile')) {
                    e.currentTarget.style.color = '#ffffff';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive('/profile')) {
                    e.currentTarget.style.color = '#a1a1aa';
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                Profile
              </Link>
            )}

          </div>

          {/* Right — Auth Buttons or User */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}
               className="desktop-nav">
            {user ? (
              <>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0.25rem 0.625rem',
                  borderRadius: '8px',
                  background: 'rgba(129, 140, 248, 0.08)',
                  border: '1px solid rgba(129, 140, 248, 0.15)',
                }}>
                  <div style={{
                    width: '26px', height: '26px',
                    background: 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)',
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '11px', color: '#fff',
                  }}>
                    {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <span style={{ color: '#e4e4e7', fontSize: '0.8125rem', fontWeight: 500, maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.name || user.email}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  style={{
                    padding: '0.375rem 0.875rem',
                    borderRadius: '8px',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    border: '1px solid rgba(39, 39, 42, 0.8)',
                    background: 'transparent',
                    color: '#a1a1aa',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.color = '#ffffff';
                    e.currentTarget.style.borderColor = 'rgba(63, 63, 70, 1)';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.color = '#a1a1aa';
                    e.currentTarget.style.borderColor = 'rgba(39, 39, 42, 0.8)';
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" style={{
                  padding: '0.375rem 0.875rem',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: '#a1a1aa',
                  transition: 'all 0.15s ease',
                }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#ffffff'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#a1a1aa'; }}
                >
                  Login
                </Link>
                <Link to="/register" style={{
                  padding: '0.375rem 1rem',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  color: '#ffffff',
                  background: 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)',
                  transition: 'opacity 0.15s ease',
                }}
                  onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; }}
                  onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(p => !p)}
            className="mobile-menu-btn"
            aria-label="Toggle menu"
            style={{
              display: 'none',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '0.375rem',
              borderRadius: '8px',
              color: '#a1a1aa',
              transition: 'color 0.15s',
            }}
          >
            {mobileOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div style={{
            borderTop: '1px solid rgba(39, 39, 42, 0.6)',
            background: 'rgba(9, 9, 11, 0.98)',
            padding: '1rem 1.5rem',
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {NAV_LINKS.map(({ name, to }) => (
                <Link
                  key={to}
                  to={to}
                  style={{
                    padding: '0.625rem 0.875rem',
                    borderRadius: '8px',
                    fontSize: '0.9375rem',
                    fontWeight: 500,
                    textDecoration: 'none',
                    color: isActive(to) ? '#818cf8' : '#a1a1aa',
                    background: isActive(to) ? 'rgba(129, 140, 248, 0.1)' : 'transparent',
                  }}
                >
                  {name}
                </Link>
              ))}

              <div style={{ height: '1px', background: 'rgba(39, 39, 42, 0.6)', margin: '0.5rem 0' }} />

              {user ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0.875rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                      width: '30px', height: '30px',
                      background: 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)',
                      borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: '12px', color: '#fff',
                    }}>
                      {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                    </div>
                    <span style={{ color: '#e4e4e7', fontSize: '0.875rem', fontWeight: 500 }}>
                      {user.name || user.email}
                    </span>
                  </div>
                  <button onClick={handleLogout} style={{
                    padding: '0.375rem 0.875rem',
                    borderRadius: '8px',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    border: '1px solid rgba(39, 39, 42, 0.8)',
                    background: 'transparent',
                    color: '#a1a1aa',
                    cursor: 'pointer',
                  }}>
                    Logout
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.75rem', padding: '0.5rem 0.875rem' }}>
                  <Link to="/login" style={{
                    flex: 1, textAlign: 'center',
                    padding: '0.625rem',
                    borderRadius: '8px',
                    fontSize: '0.9375rem',
                    fontWeight: 500,
                    textDecoration: 'none',
                    color: '#a1a1aa',
                    border: '1px solid rgba(39, 39, 42, 0.8)',
                  }}>Login</Link>
                  <Link to="/register" style={{
                    flex: 1, textAlign: 'center',
                    padding: '0.625rem',
                    borderRadius: '8px',
                    fontSize: '0.9375rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    color: '#fff',
                    background: 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)',
                  }}>Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Spacer so content doesn't hide behind fixed nav */}
      <div style={{ height: '60px' }} />

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}
