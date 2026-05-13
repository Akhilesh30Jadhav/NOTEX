// src/pages/NotFound.jsx
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function NotFound() {
  const navigate = useNavigate();
  const [count, setCount] = useState(10);

  useEffect(() => {
    const t = setInterval(() => {
      setCount(c => {
        if (c <= 1) { clearInterval(t); navigate('/'); }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [navigate]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      textAlign: 'center',
      padding: '2rem',
      color: '#fff',
    }}>
      {/* Glowing 404 */}
      <div style={{ position: 'relative', marginBottom: '2rem' }}>
        <div style={{
          fontSize: 'clamp(6rem, 18vw, 10rem)',
          fontWeight: 900,
          letterSpacing: '-0.05em',
          lineHeight: 1,
          background: 'linear-gradient(135deg, #818cf8 0%, #a78bfa 50%, #f472b6 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: 'drop-shadow(0 0 60px rgba(129,140,248,0.3))',
          userSelect: 'none',
        }}>
          404
        </div>
        {/* Radial glow under the text */}
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '300px', height: '300px',
          background: 'radial-gradient(circle, rgba(129,140,248,0.15), transparent 70%)',
          filter: 'blur(40px)',
          pointerEvents: 'none',
          zIndex: -1,
        }} />
      </div>

      {/* Message */}
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem', color: '#f4f4f5' }}>
        Page Not Found
      </h1>
      <p style={{ color: '#71717a', fontSize: '1rem', maxWidth: '400px', lineHeight: 1.7, marginBottom: '2.5rem' }}>
        The page you're looking for doesn't exist or has been moved. 
        You'll be redirected to the home page in{' '}
        <span style={{ color: '#818cf8', fontWeight: 700 }}>{count}s</span>.
      </p>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            padding: '0.75rem 1.75rem',
            background: '#18181b',
            border: '1px solid #27272a',
            color: '#e4e4e7',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'border-color 0.2s ease',
          }}
          onMouseEnter={e => e.target.style.borderColor = '#818cf8'}
          onMouseLeave={e => e.target.style.borderColor = '#27272a'}
        >
          ← Go Back
        </button>

        <button
          onClick={() => navigate('/')}
          style={{
            padding: '0.75rem 1.75rem',
            background: 'linear-gradient(135deg, #818cf8, #a78bfa)',
            border: 'none',
            color: '#fff',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'opacity 0.2s ease',
          }}
          onMouseEnter={e => e.target.style.opacity = '0.88'}
          onMouseLeave={e => e.target.style.opacity = '1'}
        >
          🏠 Home
        </button>
      </div>
    </div>
  );
}
