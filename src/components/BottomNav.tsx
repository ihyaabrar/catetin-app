import React, { useState } from 'react';
import { Home, AlignJustify, BarChart2, Settings, Plus, Sparkles, PenLine, X } from 'lucide-react';
import { useStore } from '../store/useStore';

type Tab = 'home' | 'transactions' | 'reports' | 'settings';

const tabs: { id: Tab; icon: React.ElementType; label: string }[] = [
  { id: 'home',         icon: Home,         label: 'Beranda'   },
  { id: 'transactions', icon: AlignJustify, label: 'Transaksi' },
  { id: 'reports',      icon: BarChart2,    label: 'Laporan'   },
  { id: 'settings',     icon: Settings,     label: 'Setelan'   },
];

const BottomNav: React.FC<{ onAIPress: () => void }> = ({ onAIPress }) => {
  const activeTab             = useStore(s => s.activeTab);
  const setActiveTab          = useStore(s => s.setActiveTab);
  const setShowAddTransaction = useStore(s => s.setShowAddTransaction);
  const [open, setOpen]       = useState(false);

  const handleManual = () => {
    setOpen(false);
    setShowAddTransaction(true);
  };

  const handleAI = () => {
    setOpen(false);
    onAIPress();
  };

  const NavBtn = ({ tab }: { tab: typeof tabs[0] }) => {
    const active = activeTab === tab.id;
    const Icon   = tab.icon;
    return (
      <button
        onClick={() => { setOpen(false); setActiveTab(tab.id); }}
        style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: 4, border: 'none', background: 'none',
          cursor: 'pointer', padding: '10px 4px 8px',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <div style={{
          width: 44, height: 32, borderRadius: 10,
          background: active ? 'rgba(99,102,241,0.12)' : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background 0.2s',
        }}>
          <Icon size={20} color={active ? '#6366f1' : '#94a3b8'} strokeWidth={active ? 2.5 : 1.8} />
        </div>
        <span style={{
          fontSize: 10, fontWeight: active ? 700 : 400,
          color: active ? '#6366f1' : '#94a3b8',
          letterSpacing: 0.1, fontFamily: 'Inter, sans-serif',
        }}>
          {tab.label}
        </span>
      </button>
    );
  };

  return (
    <>
      {/* Backdrop — close menu when tapping outside */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'absolute', inset: 0, zIndex: 48,
            background: 'rgba(15,12,41,0.45)',
            backdropFilter: 'blur(3px)',
          }}
        />
      )}

      <nav style={{
        flexShrink: 0, background: 'white',
        borderRadius: '24px 24px 0 0',
        boxShadow: '0 -4px 24px rgba(99,102,241,0.1)',
        position: 'relative', zIndex: 50,
        paddingBottom: 'env(safe-area-inset-bottom, 6px)',
      }}>

        {/* ── Popup options ── */}
        {open && (
          <div style={{
            position: 'absolute', bottom: '100%', left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            gap: 12, paddingBottom: 16,
            animation: 'slideUp 0.22s ease both',
          }}>
            {/* AI option */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{
                background: 'white', borderRadius: 12, padding: '6px 14px',
                fontSize: 13, fontWeight: 600, color: '#6366f1',
                boxShadow: '0 4px 16px rgba(99,102,241,0.18)',
                whiteSpace: 'nowrap',
              }}>
                AI Asisten
              </span>
              <button
                onClick={handleAI}
                style={{
                  width: 52, height: 52, borderRadius: 16,
                  background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                  border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 6px 20px rgba(99,102,241,0.5)',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <Sparkles size={22} color="white" />
              </button>
            </div>

            {/* Manual option */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{
                background: 'white', borderRadius: 12, padding: '6px 14px',
                fontSize: 13, fontWeight: 600, color: '#374151',
                boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                whiteSpace: 'nowrap',
              }}>
                Input Manual
              </span>
              <button
                onClick={handleManual}
                style={{
                  width: 52, height: 52, borderRadius: 16,
                  background: 'linear-gradient(135deg,#f093fb,#f5576c)',
                  border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 6px 20px rgba(245,87,108,0.45)',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <PenLine size={22} color="white" />
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'stretch' }}>
          {/* Left tabs */}
          {tabs.slice(0, 2).map(t => <NavBtn key={t.id} tab={t} />)}

          {/* Center FAB */}
          <div style={{
            width: 72, flexShrink: 0,
            display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
            position: 'relative',
          }}>
            {/* White notch */}
            <div style={{
              position: 'absolute', top: -20, width: 68, height: 68,
              borderRadius: '50%', background: 'white', boxShadow: '0 -2px 0 white',
            }} />
            {/* FAB */}
            <button
              onClick={() => setOpen(o => !o)}
              style={{
                position: 'absolute', top: -26,
                width: 54, height: 54, borderRadius: '50%',
                background: open
                  ? 'linear-gradient(145deg,#374151,#1e1b4b)'
                  : 'linear-gradient(145deg,#6366f1,#8b5cf6)',
                border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: open
                  ? '0 8px 24px rgba(30,27,75,0.45)'
                  : '0 8px 24px rgba(99,102,241,0.55)',
                WebkitTapHighlightColor: 'transparent',
                transition: 'background 0.2s, box-shadow 0.2s, transform 0.2s',
                transform: open ? 'rotate(45deg)' : 'rotate(0deg)',
              }}
            >
              {open
                ? <X size={24} color="white" strokeWidth={2.5} />
                : <Plus size={26} color="white" strokeWidth={2.5} />
              }
            </button>
          </div>

          {/* Right tabs */}
          {tabs.slice(2).map(t => <NavBtn key={t.id} tab={t} />)}
        </div>
      </nav>
    </>
  );
};

export default BottomNav;
