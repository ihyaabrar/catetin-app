import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import Logo from './Logo';

const SplashScreen: React.FC = () => {
  const [phase, setPhase] = useState(0);
  const [progress, setProgress] = useState(0);
  const { isLoggedIn, setAppScreen } = useStore();

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 300);
    const t2 = setTimeout(() => setPhase(2), 800);
    let pct = 0;
    const iv = setInterval(() => { pct += 2.2; setProgress(Math.min(pct, 100)); if (pct >= 100) clearInterval(iv); }, 30);
    const t3 = setTimeout(() => setAppScreen(isLoggedIn ? 'main' : 'auth'), 2800);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearInterval(iv); };
  }, [isLoggedIn, setAppScreen]);

  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: 'linear-gradient(145deg,#0f0c29 0%,#302b63 55%,#1a1040 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
    }}>
      {/* Animated background rings */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div className="anim-spin-slow" style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', border: '1px solid rgba(99,102,241,0.12)', top: -120, right: -120 }} />
        <div style={{ position: 'absolute', width: 280, height: 280, borderRadius: '50%', border: '1px solid rgba(139,92,246,0.08)', bottom: -80, left: -80, animation: 'spinSlow 15s linear infinite reverse' }} />
        <div style={{ position: 'absolute', width: 160, height: 160, borderRadius: '50%', border: '1px solid rgba(99,102,241,0.1)', top: '30%', left: '10%', animation: 'spinSlow 20s linear infinite' }} />
        {/* Glow blobs */}
        <div style={{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', top: '20%', right: '10%' }} />
        <div style={{ position: 'absolute', width: 150, height: 150, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)', bottom: '25%', left: '15%' }} />
      </div>

      {/* Logo — langsung tanpa container */}
      <div className="anim-bounce" style={{ marginBottom: 24, position: 'relative' }}>
        {/* Glow di belakang logo */}
        <div style={{
          position: 'absolute', inset: -16, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.35) 0%, transparent 70%)',
          animation: 'pulseGlow 2s ease-in-out infinite',
          pointerEvents: 'none',
        }} />
        <Logo size={96} animated />
      </div>

      {/* App name */}
      {phase >= 1 && (
        <div className="anim-up" style={{ textAlign: 'center', marginBottom: 6 }}>
          <h1 style={{
            fontSize: 44, fontWeight: 900, color: 'white',
            letterSpacing: -2,
            background: 'linear-gradient(135deg,#fff 0%,rgba(255,255,255,0.7) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Catetin
          </h1>
        </div>
      )}
      {phase >= 1 && (
        <div className="anim-up delay-1" style={{ textAlign: 'center', marginBottom: 52 }}>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: 500 }}>
            Pencatatan Keuangan
          </p>
        </div>
      )}

      {/* Progress bar */}
      {phase >= 2 && (
        <div className="anim-fade" style={{ position: 'absolute', bottom: 56, width: 160 }}>
          <div style={{ height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${progress}%`,
              background: 'linear-gradient(90deg,#6366f1,#8b5cf6,#a78bfa)',
              borderRadius: 2, transition: 'width 0.05s linear',
              boxShadow: '0 0 8px rgba(99,102,241,0.8)',
            }} />
          </div>
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', textAlign: 'center', marginTop: 10, letterSpacing: 1 }}>
            v1.0.0
          </p>
        </div>
      )}
    </div>
  );
};

export default SplashScreen;
