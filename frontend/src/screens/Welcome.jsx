import React, { useEffect, useState } from 'react';

export default function Welcome({ onStart }) {
  const [visible, setVisible] = useState(false);
  const [taglineVisible, setTaglineVisible] = useState(false);
  const [btnVisible, setBtnVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
    setTimeout(() => setTaglineVisible(true), 600);
    setTimeout(() => setBtnVisible(true), 1100);
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '60px 28px 48px',
      overflow: 'hidden',
      position: 'relative',
    }}>

      {/* Background glow */}
      <div style={{
        position: 'absolute',
        top: '15%', left: '50%',
        transform: 'translateX(-50%)',
        width: 300, height: 300,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(200,241,53,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Top spacer */}
      <div />

      {/* Logo block */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(30px)',
        transition: 'opacity 0.7s ease, transform 0.7s ease',
      }}>
        {/* Icon */}
        <div style={{
          width: 110, height: 110,
          borderRadius: 32,
          background: 'linear-gradient(135deg, rgba(200,241,53,0.15), rgba(200,241,53,0.05))',
          border: '1.5px solid rgba(200,241,53,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 54,
          boxShadow: '0 0 40px rgba(200,241,53,0.15), inset 0 1px 0 rgba(200,241,53,0.2)',
        }}>
          🥗
        </div>

        {/* Wordmark */}
        <div style={{ textAlign: 'center' }}>
          <h1 style={{
            fontFamily: 'Syne',
            fontSize: 52,
            fontWeight: 800,
            letterSpacing: '-2px',
            lineHeight: 1,
            marginBottom: 4,
          }}>
            Nutri<span style={{ color: 'var(--green)' }}>Fit</span>
          </h1>
          <div style={{
            width: 40, height: 3,
            background: 'linear-gradient(90deg, var(--green), transparent)',
            borderRadius: 99,
            margin: '10px auto 0',
          }} />
        </div>

        {/* Tagline */}
        <div style={{
          opacity: taglineVisible ? 1 : 0,
          transform: taglineVisible ? 'translateY(0)' : 'translateY(16px)',
          transition: 'opacity 0.6s ease, transform 0.6s ease',
          textAlign: 'center',
        }}>
          <p style={{
            fontFamily: 'Syne',
            fontSize: 20,
            fontWeight: 700,
            color: 'var(--text)',
            lineHeight: 1.3,
            marginBottom: 12,
          }}>
            Mange mieux.<br />Bouge plus.<br />
            <span style={{ color: 'var(--green)' }}>Deviens toi.</span>
          </p>
          <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.6, maxWidth: 280 }}>
            Nutrition intelligente propulsée par l'IA, personnalisée selon ton corps et tes objectifs.
          </p>
        </div>

        {/* Features pills */}
        <div style={{
          opacity: taglineVisible ? 1 : 0,
          transition: 'opacity 0.6s 0.2s ease',
          display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center',
        }}>
          {['🤖 IA Anthropic', '🇨🇭 Produits suisses', '📷 Analyse photo', '💪 Training'].map(f => (
            <span key={f} style={{
              background: 'var(--bg2)',
              border: '1px solid var(--border)',
              borderRadius: 99, padding: '5px 12px',
              fontSize: 12, color: 'var(--text2)',
            }}>{f}</span>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{
        width: '100%',
        opacity: btnVisible ? 1 : 0,
        transform: btnVisible ? 'translateY(0)' : 'translateY(20px)',
        transition: 'opacity 0.5s ease, transform 0.5s ease',
      }}>
        <button
          onClick={onStart}
          style={{
            width: '100%', padding: '18px',
            borderRadius: 16, border: 'none',
            background: 'linear-gradient(135deg, var(--green), #a8d42e)',
            color: '#0f0f0f',
            fontFamily: 'Syne', fontSize: 17, fontWeight: 800,
            cursor: 'pointer',
            boxShadow: '0 8px 32px rgba(200,241,53,0.35)',
            transition: 'transform 0.15s, box-shadow 0.15s',
            letterSpacing: '-0.3px',
          }}
          onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'}
          onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
          onTouchStart={e => e.currentTarget.style.transform = 'scale(0.97)'}
          onTouchEnd={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          Commencer mon parcours →
        </button>
        <p style={{ textAlign: 'center', color: 'var(--text2)', fontSize: 12, marginTop: 14 }}>
          Gratuit · 2 minutes · Sans compte
        </p>
      </div>
    </div>
  );
}
