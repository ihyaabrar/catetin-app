import React, { useState } from 'react';
import {
  Eye, EyeOff, ArrowLeft,
  TrendingUp, Shield, Zap, CheckCircle2,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import Logo from './Logo';

type AuthMode = 'welcome' | 'login' | 'register';

/* ── Spinner ───────────────────────────────────────────── */
const Spinner: React.FC = () => (
  <span style={{
    width: 18, height: 18,
    border: '2px solid rgba(255,255,255,0.35)',
    borderTopColor: 'white',
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'spin 0.7s linear infinite',
  }} />
);

/* ── Field ─────────────────────────────────────────────── */
const Field: React.FC<{
  label: string;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  suffix?: React.ReactNode;
}> = ({ label, type = 'text', placeholder, value, onChange, suffix }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{label}</label>
    <div style={{ position: 'relative' }}>
      <input
        className="inp"
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        style={suffix ? { paddingRight: 48 } : {}}
      />
      {suffix && (
        <span style={{
          position: 'absolute', right: 14, top: '50%',
          transform: 'translateY(-50%)',
        }}>
          {suffix}
        </span>
      )}
    </div>
  </div>
);

/* ── Auth Screen ───────────────────────────────────────── */
const AuthScreen: React.FC = () => {
  const [mode, setMode]               = useState<AuthMode>('welcome');
  const [name, setName]               = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [confirm, setConfirm]         = useState('');
  const [showPw, setShowPw]           = useState(false);
  const [showCf, setShowCf]           = useState(false);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);

  const login    = useStore(s => s.login);
  const register = useStore(s => s.register);

  const reset = () => { setError(''); setName(''); setEmail(''); setPassword(''); setConfirm(''); };

  const handleLogin = async () => {
    if (!email || !password) { setError('Isi email dan password'); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { setError('Format email tidak valid'); return; }
    setError(''); setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    const res = login(email, password);
    setLoading(false);
    if (!res.success) setError(res.error || 'Login gagal');
  };

  const handleRegister = async () => {
    if (!name.trim() || !email || !password || !confirm) { setError('Semua field wajib diisi'); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { setError('Format email tidak valid'); return; }
    if (password.length < 6) { setError('Password minimal 6 karakter'); return; }
    if (password !== confirm) { setError('Password tidak cocok'); return; }
    setError(''); setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    const res = register(name, email, password);
    setLoading(false);
    if (!res.success) setError(res.error || 'Registrasi gagal');
  };

  const EyeBtn: React.FC<{ show: boolean; toggle: () => void }> = ({ show, toggle }) => (
    <button onClick={toggle}
      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}>
      {show
        ? <EyeOff size={18} color="#94a3b8" />
        : <Eye    size={18} color="#94a3b8" />}
    </button>
  );

  /* ── Welcome ─────────────────────────────────────────── */
  if (mode === 'welcome') {
    const features = [
      { icon: TrendingUp, title: 'Pantau Keuangan',    desc: 'Laporan visual interaktif'     },
      { icon: Shield,     title: 'Data 100% Aman',     desc: 'Tersimpan penuh di perangkat'  },
      { icon: Zap,        title: 'Input Super Cepat',  desc: 'Catat transaksi < 10 detik'    },
    ];

    return (
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(145deg,#0f0c29 0%,#302b63 50%,#24243e 100%)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        {/* Deco circles */}
        <div className="anim-spin-slow" style={{
          position: 'absolute', width: 320, height: 320,
          borderRadius: '50%', border: '1px solid rgba(99,102,241,0.15)',
          top: -100, right: -100, pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', width: 200, height: 200,
          borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)',
          bottom: 160, left: -80, pointerEvents: 'none',
        }} />

        {/* Hero */}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '0 24px', gap: 0,
        }}>
          {/* Logo langsung tanpa container */}
          <div className="anim-float" style={{ marginBottom: 20, position: 'relative' }}>
            <div style={{
              position: 'absolute', inset: -20, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)',
              animation: 'pulseGlow 2s ease-in-out infinite',
              pointerEvents: 'none',
            }} />
            <Logo size={80} animated />
          </div>

          <h1 style={{
            fontSize: 40, fontWeight: 900, color: 'white',
            letterSpacing: -1.5, marginBottom: 6,
          }}>
            Catetin
          </h1>
          <p style={{
            fontSize: 14, color: 'rgba(255,255,255,0.55)',
            textAlign: 'center', lineHeight: 1.6, marginBottom: 32,
          }}>
            Pencatatan keuangan yang simpel,<br />cepat, dan menyenangkan
          </p>

          {/* Feature list */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {features.map((f, i) => (
              <div key={i} className={`anim-up delay-${i + 1}`} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                background: 'rgba(255,255,255,0.07)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 16, padding: '13px 16px',
              }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 11,
                  background: 'rgba(99,102,241,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <f.icon size={18} color="#34d399" />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: 'white', marginBottom: 1 }}>{f.title}</p>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>{f.desc}</p>
                </div>
                <CheckCircle2 size={16} color="#34d399" style={{ flexShrink: 0 }} />
              </div>
            ))}
          </div>
        </div>

        {/* CTA buttons */}
        <div style={{ padding: '16px 24px 32px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn-primary" onClick={() => setMode('register')}
            style={{ fontSize: 16, padding: '16px' }}>
            Mulai Gratis
          </button>
          <button className="btn-ghost" onClick={() => setMode('login')}
            style={{ fontSize: 15 }}>
            Sudah Punya Akun
          </button>
        </div>
      </div>
    );
  }

  /* ── Login / Register ───────────────────────────────── */
  const isLogin = mode === 'login';

  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      background: '#f8fafc', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(145deg,#0f0c29 0%,#302b63 50%,#24243e 100%)',
        padding: '52px 20px 28px',
        flexShrink: 0,
      }}>
        <button
          onClick={() => { setMode('welcome'); reset(); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,0.15)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 10, padding: '7px 14px',
            color: 'white', cursor: 'pointer', marginBottom: 20,
          }}>
          <ArrowLeft size={16} color="white" />
          <span style={{ fontSize: 13, fontWeight: 500, fontFamily: 'Inter' }}>Kembali</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 48, height: 48,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Logo size={44} />
          </div>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: 'white', marginBottom: 2 }}>
              {isLogin ? 'Selamat Datang!' : 'Buat Akun Baru'}
            </h2>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>
              {isLogin ? 'Masuk ke akun Catetin kamu' : 'Mulai perjalanan keuanganmu'}
            </p>
          </div>
        </div>
      </div>

      {/* Form body */}
      <div className="scroll-y" style={{ flex: 1, padding: '24px 20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {!isLogin && (
            <Field label="Nama Lengkap" placeholder="Masukkan nama lengkap"
              value={name} onChange={setName} />
          )}

          <Field label="Email" type="email" placeholder="nama@email.com"
            value={email} onChange={setEmail} />

          <Field
            label="Password" type={showPw ? 'text' : 'password'}
            placeholder="Min. 6 karakter"
            value={password} onChange={setPassword}
            suffix={<EyeBtn show={showPw} toggle={() => setShowPw(p => !p)} />}
          />

          {!isLogin && (
            <Field
              label="Konfirmasi Password"
              type={showCf ? 'text' : 'password'}
              placeholder="Ulangi password"
              value={confirm} onChange={setConfirm}
              suffix={<EyeBtn show={showCf} toggle={() => setShowCf(p => !p)} />}
            />
          )}

          {/* Error */}
          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fecaca',
              borderRadius: 12, padding: '11px 14px',
              color: '#dc2626', fontSize: 13, fontWeight: 500,
            }}>
              ⚠ {error}
            </div>
          )}

          {isLogin && (
            <p style={{ textAlign: 'right', fontSize: 13, color: '#6366f1', fontWeight: 600, cursor: 'pointer' }}>
              Lupa Password?
            </p>
          )}

          {/* Submit */}
          <button
            className="btn-primary"
            onClick={isLogin ? handleLogin : handleRegister}
            disabled={loading}
            style={{ marginTop: 4, padding: '15px', fontSize: 15 }}
          >
            {loading ? <Spinner /> : null}
            {loading ? (isLogin ? 'Masuk...' : 'Mendaftar...') : (isLogin ? 'Masuk' : 'Daftar Sekarang')}
          </button>

          {/* Switch mode */}
          <p style={{ textAlign: 'center', fontSize: 14, color: '#64748b', paddingBottom: 16 }}>
            {isLogin ? 'Belum punya akun? ' : 'Sudah punya akun? '}
            <span
              onClick={() => { setMode(isLogin ? 'register' : 'login'); reset(); }}
              style={{ color: '#6366f1', fontWeight: 700, cursor: 'pointer' }}>
              {isLogin ? 'Daftar' : 'Masuk'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
