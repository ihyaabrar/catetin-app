import React, { useState } from 'react';
import { X, ChevronRight, ArrowDownRight, ArrowUpRight, ArrowLeftRight, Check, AlertCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatInputAmount, parseAmount, formatRupiah } from '../utils/format';
import CategoryIcon from './CategoryIcon';

const TYPE_CFG = {
  expense:  { label: 'Pengeluaran', grad: 'linear-gradient(135deg,#f093fb,#f5576c)', color: '#f5576c', shadow: 'rgba(245,87,108,0.4)',  icon: ArrowDownRight },
  income:   { label: 'Pemasukan',   grad: 'linear-gradient(135deg,#43e97b,#38f9d7)', color: '#10b981', shadow: 'rgba(67,233,123,0.4)',   icon: ArrowUpRight   },
  transfer: { label: 'Transfer',    grad: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#6366f1', shadow: 'rgba(102,126,234,0.4)',  icon: ArrowLeftRight },
};

const Label: React.FC<{ text: string }> = ({ text }) => (
  <p style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.6 }}>{text}</p>
);

const AddTransaction: React.FC = () => {
  const { wallets, categories, addTransaction, setShowAddTransaction } = useStore();

  const [type,     setType]     = useState<'expense'|'income'|'transfer'>('expense');
  const [amount,   setAmount]   = useState('');
  const [catId,    setCatId]    = useState('');
  const [walletId, setWalletId] = useState(wallets[0]?.id || '');
  const [toWallet, setToWallet] = useState(wallets[1]?.id || wallets[0]?.id || '');
  const [note,     setNote]     = useState('');
  const [date,     setDate]     = useState(new Date().toISOString().slice(0, 10));
  const [step,     setStep]     = useState<'main'|'category'>('main');
  const [error,    setError]    = useState('');

  const today        = new Date().toISOString().slice(0, 10);
  const cfg          = TYPE_CFG[type];
  const filteredCats = categories.filter(c => c.type === (type === 'transfer' ? 'expense' : type));
  const selectedCat  = categories.find(c => c.id === catId);
  const selectedWallet = wallets.find(w => w.id === walletId);

  const handleSetWalletId = (id: string) => {
    setWalletId(id);
    if (toWallet === id) { const o = wallets.find(w => w.id !== id); if (o) setToWallet(o.id); }
  };

  const handleSave = () => {
    setError('');
    const num = parseAmount(amount);
    if (!num)                          { setError('Masukkan jumlah yang valid'); return; }
    if (!catId && type !== 'transfer') { setError('Pilih kategori'); return; }
    if (!walletId)                     { setError('Pilih dompet'); return; }
    if (type === 'transfer' && walletId === toWallet) { setError('Dompet asal dan tujuan tidak boleh sama'); return; }
    const res = addTransaction({ type, amount: num, categoryId: type === 'transfer' ? 'transfer' : catId, walletId, toWalletId: type === 'transfer' ? toWallet : undefined, note: note.trim(), date: new Date(date).toISOString() });
    if (!res.success) { setError(res.error || 'Gagal menyimpan'); return; }
    setShowAddTransaction(false);
  };

  /* ── Category picker ── */
  if (step === 'category') {
    return (
      <div style={{ position: 'absolute', inset: 0, zIndex: 110, display: 'flex', flexDirection: 'column', background: '#f0f4ff' }}>
        {/* Header */}
        <div style={{ background: 'linear-gradient(145deg,#0f0c29,#302b63)', padding: '48px 18px 20px', flexShrink: 0, borderRadius: '0 0 24px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => setStep('main')} style={{ width: 36, height: 36, borderRadius: 11, background: 'rgba(255,255,255,0.12)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={18} color="white" />
            </button>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: 'white' }}>Pilih Kategori</h3>
          </div>
        </div>
        <div className="scroll-y" style={{ flex: 1, padding: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
            {filteredCats.map(cat => {
              const sel = catId === cat.id;
              return (
                <button key={cat.id} onClick={() => { setCatId(cat.id); setStep('main'); }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '12px 6px', borderRadius: 16, border: `2px solid ${sel ? cat.color : 'transparent'}`, background: sel ? `${cat.color}15` : 'white', cursor: 'pointer', boxShadow: sel ? `0 4px 12px ${cat.color}30` : '0 1px 6px rgba(99,102,241,0.06)' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: cat.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CategoryIcon icon={cat.icon} size={20} color="white" />
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 600, color: sel ? cat.color : '#475569', textAlign: 'center', lineHeight: 1.2 }}>{cat.name}</span>
                  {sel && <Check size={12} color={cat.color} />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* ── Main sheet ── */
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 100 }}>
      <div onClick={() => setShowAddTransaction(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(15,12,41,0.6)', backdropFilter: 'blur(4px)' }} />

      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, borderRadius: '28px 28px 0 0', maxHeight: '94dvh', display: 'flex', flexDirection: 'column', zIndex: 101, overflow: 'hidden' }}>

        {/* ── Colored header with amount ── */}
        <div style={{ background: cfg.grad, padding: '16px 20px 24px', flexShrink: 0, position: 'relative' }}>
          {/* Handle */}
          <div style={{ width: 36, height: 4, background: 'rgba(255,255,255,0.4)', borderRadius: 2, margin: '0 auto 16px' }} />

          {/* Top row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontSize: 17, fontWeight: 800, color: 'white' }}>Tambah Transaksi</h3>
            <button onClick={() => setShowAddTransaction(false)} style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(255,255,255,0.2)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} color="white" />
            </button>
          </div>

          {/* Type selector */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.15)', borderRadius: 14, padding: 3, gap: 3, marginBottom: 20 }}>
            {(['expense','income','transfer'] as const).map(t => {
              const c = TYPE_CFG[t]; const active = type === t;
              return (
                <button key={t} onClick={() => { setType(t); setCatId(''); setError(''); }} style={{ flex: 1, padding: '8px 4px', borderRadius: 11, border: 'none', background: active ? 'rgba(255,255,255,0.25)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, transition: 'all 0.2s' }}>
                  <c.icon size={13} color="white" opacity={active ? 1 : 0.55} />
                  <span style={{ fontSize: 11, fontWeight: active ? 700 : 500, color: 'white', opacity: active ? 1 : 0.55, fontFamily: 'Inter' }}>{c.label}</span>
                </button>
              );
            })}
          </div>

          {/* Amount input */}
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', fontWeight: 500, marginBottom: 4, letterSpacing: 0.5, textTransform: 'uppercase' }}>Jumlah</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>Rp</span>
              <input
                type="text" inputMode="numeric" placeholder="0"
                value={amount}
                onChange={e => { setAmount(formatInputAmount(e.target.value)); setError(''); }}
                style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: 40, fontWeight: 900, color: 'white', textAlign: 'center', fontFamily: 'Inter', width: '100%', minWidth: 0 }}
              />
            </div>
          </div>
        </div>

        {/* ── Form body ── */}
        <div style={{ background: '#f0f4ff', flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div className="scroll-y" style={{ flex: 1, padding: '20px 18px 32px' }}>

            {/* Error */}
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '10px 14px', marginBottom: 14 }}>
                <AlertCircle size={15} color="#ef4444" />
                <span style={{ fontSize: 13, color: '#dc2626', fontWeight: 500 }}>{error}</span>
              </div>
            )}

            {/* Category */}
            {type !== 'transfer' && (
              <div style={{ marginBottom: 14 }}>
                <Label text="Kategori" />
                <button onClick={() => setStep('category')} style={{ width: '100%', padding: '13px 14px', background: 'white', border: `1.5px solid ${selectedCat ? selectedCat.color + '40' : 'rgba(99,102,241,0.15)'}`, borderRadius: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 1px 8px rgba(99,102,241,0.06)' }}>
                  {selectedCat ? (
                    <>
                      <div style={{ width: 36, height: 36, borderRadius: 11, background: selectedCat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <CategoryIcon icon={selectedCat.icon} size={17} color="white" />
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#1e1b4b', flex: 1, textAlign: 'left' }}>{selectedCat.name}</span>
                    </>
                  ) : (
                    <span style={{ fontSize: 14, color: '#94a3b8', flex: 1, textAlign: 'left' }}>Pilih kategori...</span>
                  )}
                  <ChevronRight size={16} color="#94a3b8" />
                </button>
              </div>
            )}

            {/* Wallet */}
            <div style={{ marginBottom: 14 }}>
              <Label text={type === 'transfer' ? 'Dari Dompet' : 'Dompet'} />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {wallets.map(w => {
                  const active = walletId === w.id;
                  return (
                    <button key={w.id} onClick={() => handleSetWalletId(w.id)} style={{ padding: '9px 16px', borderRadius: 12, background: active ? cfg.color : 'white', border: `1.5px solid ${active ? cfg.color : 'rgba(99,102,241,0.15)'}`, cursor: 'pointer', fontFamily: 'Inter', fontSize: 13, fontWeight: 600, color: active ? 'white' : '#374151', boxShadow: active ? `0 4px 12px ${cfg.shadow}` : '0 1px 6px rgba(99,102,241,0.06)', transition: 'all 0.15s' }}>
                      {w.name}
                    </button>
                  );
                })}
              </div>
              {selectedWallet && (
                <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 6 }}>Saldo: {formatRupiah(selectedWallet.balance)}</p>
              )}
            </div>

            {/* To wallet (transfer) */}
            {type === 'transfer' && (
              <div style={{ marginBottom: 14 }}>
                <Label text="Ke Dompet" />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {wallets.filter(w => w.id !== walletId).map(w => (
                    <button key={w.id} onClick={() => setToWallet(w.id)} style={{ padding: '9px 16px', borderRadius: 12, background: toWallet === w.id ? cfg.color : 'white', border: `1.5px solid ${toWallet === w.id ? cfg.color : 'rgba(99,102,241,0.15)'}`, cursor: 'pointer', fontFamily: 'Inter', fontSize: 13, fontWeight: 600, color: toWallet === w.id ? 'white' : '#374151', transition: 'all 0.15s' }}>
                      {w.name}
                    </button>
                  ))}
                </div>
                {wallets.filter(w => w.id !== walletId).length === 0 && (
                  <p style={{ fontSize: 12, color: '#ef4444', marginTop: 6 }}>Tambah minimal 2 dompet untuk transfer</p>
                )}
              </div>
            )}

            {/* Date */}
            <div style={{ marginBottom: 14 }}>
              <Label text="Tanggal" />
              <input type="date" className="inp" value={date} max={today} onChange={e => setDate(e.target.value)} style={{ background: 'white', border: '1.5px solid rgba(99,102,241,0.15)' }} />
            </div>

            {/* Note */}
            <div style={{ marginBottom: 24 }}>
              <Label text="Catatan (Opsional)" />
              <input type="text" className="inp" placeholder="Tambah catatan..." value={note} maxLength={100} onChange={e => setNote(e.target.value)} style={{ background: 'white', border: '1.5px solid rgba(99,102,241,0.15)' }} />
            </div>

            {/* Save button */}
            <button onClick={handleSave} style={{ width: '100%', padding: '16px', borderRadius: 16, border: 'none', background: cfg.grad, color: 'white', fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter', boxShadow: `0 8px 24px ${cfg.shadow}`, letterSpacing: 0.3 }}>
              Simpan Transaksi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTransaction;
