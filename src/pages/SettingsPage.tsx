import React, { useState } from 'react';
import { Wallet, Landmark, Smartphone, Plus, Trash2, ChevronRight, LogOut, User, Download, RefreshCw, Target, PiggyBank, Tag, Camera, Lock, Mail, Edit3, Check, X, Info, Code2, Shield, Mail as MailIcon } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useAppDialog } from '../components/DialogProvider';
import { formatRupiah, getCurrentMonth, formatMonthFull } from '../utils/format';
import CategoryIcon from '../components/CategoryIcon';

type Section = 'main' | 'wallets' | 'categories' | 'budgets' | 'goals' | 'account';

const WALLET_GRADS: Record<string, string> = { cash: 'linear-gradient(135deg,#667eea,#764ba2)', bank: 'linear-gradient(135deg,#f093fb,#f5576c)', ewallet: 'linear-gradient(135deg,#4facfe,#00f2fe)' };
const WALLET_ICONS: Record<string, React.ReactNode> = { cash: <Wallet size={16} color="white"/>, bank: <Landmark size={16} color="white"/>, ewallet: <Smartphone size={16} color="white"/> };
const WALLET_COLORS: Record<string, string> = { cash: '#667eea', bank: '#f5576c', ewallet: '#4facfe' };

const SubHeader: React.FC<{ title: string; onBack: () => void }> = ({ title, onBack }) => (
  <div style={{ background: 'linear-gradient(145deg,#0f0c29 0%,#302b63 50%,#24243e 100%)', padding: '48px 16px 18px', flexShrink: 0, borderRadius: '0 0 28px 28px' }}>
    <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, padding: '7px 12px', color: 'white', cursor: 'pointer', marginBottom: 16 }}>
      <ChevronRight size={14} color="white" style={{ transform: 'rotate(180deg)' }} />
      <span style={{ fontSize: 13, fontWeight: 500, fontFamily: 'Inter' }}>Kembali</span>
    </button>
    <h2 style={{ fontSize: 20, fontWeight: 800, color: 'white' }}>{title}</h2>
  </div>
);

/* ── Account Section ── */
const AccountSection: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { currentUser, updateUser } = useStore();
  const [editName, setEditName]   = useState(false);
  const [name, setName]           = useState(currentUser?.name || '');
  const [editEmail, setEditEmail] = useState(false);
  const [email, setEmail]         = useState(currentUser?.email || '');
  const [showPw, setShowPw]       = useState(false);
  const [curPw, setCurPw]         = useState('');
  const [newPw, setNewPw]         = useState('');
  const [confPw, setConfPw]       = useState('');
  const [msg, setMsg]             = useState('');
  const [err, setErr]             = useState('');

  const saveName = () => {
    if (!name.trim()) { setErr('Nama tidak boleh kosong'); return; }
    const res = updateUser({ name: name.trim() });
    if (res.success) { setEditName(false); setErr(''); setMsg('Nama berhasil diubah'); setTimeout(() => setMsg(''), 2000); }
    else setErr(res.error || 'Gagal');
  };
  const saveEmail = () => {
    if (!email.trim()) { setErr('Email tidak boleh kosong'); return; }
    const res = updateUser({ email: email.trim() });
    if (res.success) { setEditEmail(false); setErr(''); setMsg('Email berhasil diubah'); setTimeout(() => setMsg(''), 2000); }
    else setErr(res.error || 'Gagal');
  };
  const savePassword = () => {
    if (!curPw || !newPw || !confPw) { setErr('Semua field wajib diisi'); return; }
    if (newPw !== confPw) { setErr('Password baru tidak cocok'); return; }
    const res = updateUser({}, newPw, curPw);
    if (res.success) { setShowPw(false); setCurPw(''); setNewPw(''); setConfPw(''); setMsg('Password berhasil diubah'); setTimeout(() => setMsg(''), 2000); }
    else setErr(res.error || 'Gagal');
  };
  const pickAvatar = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => { updateUser({ avatar: reader.result as string }); setMsg('Foto berhasil diubah'); setTimeout(() => setMsg(''), 2000); };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <SubHeader title="Akun Saya" onBack={onBack} />
      <div className="scroll-y" style={{ flex: 1, padding: '20px 16px 100px', background: '#f0f4ff' }}>
        {msg && <div style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, padding: '10px 14px', marginBottom: 14, color: '#6366f1', fontSize: 13, fontWeight: 600 }}>✅ {msg}</div>}
        {err && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '10px 14px', marginBottom: 14, color: '#dc2626', fontSize: 13, fontWeight: 500 }} onClick={() => setErr('')}>{err}</div>}

        {/* Avatar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <div style={{ width: 88, height: 88, borderRadius: 28, background: currentUser?.avatar ? 'transparent' : 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 8px 24px rgba(99,102,241,0.35)' }}>
              {currentUser?.avatar ? <img src={currentUser.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="avatar"/> : <span style={{ fontSize: 36 }}>👤</span>}
            </div>
            <button onClick={pickAvatar} style={{ position: 'absolute', bottom: -4, right: -4, width: 30, height: 30, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <Camera size={14} color="white"/>
            </button>
          </div>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#1e1b4b' }}>{currentUser?.name}</p>
          <p style={{ fontSize: 12, color: '#94a3b8' }}>{currentUser?.email}</p>
        </div>

        {/* Name */}
        <div className="card" style={{ padding: '16px', marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: editName ? 12 : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 11, background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={16} color="white"/></div>
              <div><p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 1 }}>Nama Lengkap</p><p style={{ fontSize: 14, fontWeight: 600, color: '#1e1b4b' }}>{currentUser?.name}</p></div>
            </div>
            <button onClick={() => { setEditName(!editName); setErr(''); }} style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(99,102,241,0.08)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              {editName ? <X size={15} color="#6366f1"/> : <Edit3 size={15} color="#6366f1"/>}
            </button>
          </div>
          {editName && (<div style={{ display: 'flex', gap: 8 }}>
            <input className="inp" value={name} onChange={e => setName(e.target.value)} placeholder="Nama lengkap" style={{ flex: 1 }}/>
            <button onClick={saveName} style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Check size={16} color="white"/></button>
          </div>)}
        </div>

        {/* Email */}
        <div className="card" style={{ padding: '16px', marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: editEmail ? 12 : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 11, background: 'linear-gradient(135deg,#4facfe,#00f2fe)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Mail size={16} color="white"/></div>
              <div><p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 1 }}>Email</p><p style={{ fontSize: 14, fontWeight: 600, color: '#1e1b4b' }}>{currentUser?.email}</p></div>
            </div>
            <button onClick={() => { setEditEmail(!editEmail); setErr(''); }} style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(99,102,241,0.08)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              {editEmail ? <X size={15} color="#6366f1"/> : <Edit3 size={15} color="#6366f1"/>}
            </button>
          </div>
          {editEmail && (<div style={{ display: 'flex', gap: 8 }}>
            <input className="inp" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email baru" style={{ flex: 1 }}/>
            <button onClick={saveEmail} style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Check size={16} color="white"/></button>
          </div>)}
        </div>

        {/* Password */}
        <div className="card" style={{ padding: '16px', marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showPw ? 12 : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 11, background: 'linear-gradient(135deg,#f093fb,#f5576c)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Lock size={16} color="white"/></div>
              <div><p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 1 }}>Password</p><p style={{ fontSize: 14, fontWeight: 600, color: '#1e1b4b' }}>••••••••</p></div>
            </div>
            <button onClick={() => { setShowPw(!showPw); setErr(''); }} style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(99,102,241,0.08)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              {showPw ? <X size={15} color="#6366f1"/> : <Edit3 size={15} color="#6366f1"/>}
            </button>
          </div>
          {showPw && (<div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input className="inp" type="password" value={curPw} onChange={e => setCurPw(e.target.value)} placeholder="Password lama"/>
            <input className="inp" type="password" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="Password baru (min. 6 karakter)"/>
            <input className="inp" type="password" value={confPw} onChange={e => setConfPw(e.target.value)} placeholder="Konfirmasi password baru"/>
            <button onClick={savePassword} className="btn-primary" style={{ marginTop: 4 }}>Simpan Password</button>
          </div>)}
        </div>
      </div>
    </div>
  );
};
/* ── Wallets Section ── */
const WalletsSection: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { wallets, addWallet, deleteWallet } = useStore();
  const dlg = useAppDialog();
  const [showForm, setShowForm] = useState(false);
  const [wName, setWName] = useState('');
  const [wType, setWType] = useState<'cash'|'bank'|'ewallet'>('cash');
  const addW = async () => {
    if (!wName.trim()) return;
    const res = addWallet({ name: wName, type: wType, balance: 0, color: WALLET_COLORS[wType], icon: wType });
    if (!res.success) { await dlg.alert(res.error || 'Gagal', 'error'); return; }
    setWName(''); setShowForm(false);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <SubHeader title="Dompet" onBack={onBack}/>
      <div className="scroll-y" style={{ flex: 1, padding: '16px 16px 100px', background: '#f0f4ff' }}>
        {wallets.map(w => (
          <div key={w.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 15px', marginBottom: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: WALLET_GRADS[w.type], display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{WALLET_ICONS[w.type]}</div>
            <div style={{ flex: 1 }}><p style={{ fontSize: 14, fontWeight: 600, color: '#1e1b4b', marginBottom: 2 }}>{w.name}</p><p style={{ fontSize: 13, fontWeight: 700, color: '#6366f1' }}>{formatRupiah(w.balance)}</p></div>
            <button onClick={async () => { const ok = await dlg.confirm(`Hapus dompet "${w.name}"?`, "Hapus Dompet"); if (!ok) return; const res = deleteWallet(w.id); if (!res.success) await dlg.alert(res.error || "Gagal", "error"); }} style={{ width: 32, height: 32, borderRadius: 9, background: '#fef2f2', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Trash2 size={14} color="#ef4444"/></button>
          </div>
        ))}
        {!showForm ? (
          <button onClick={() => setShowForm(true)} style={{ width: '100%', padding: '14px', borderRadius: 16, background: 'white', border: '2px dashed rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer', color: '#6366f1', fontSize: 14, fontWeight: 600, fontFamily: 'Inter' }}><Plus size={18} color="#6366f1"/> Tambah Dompet</button>
        ) : (
          <div className="card" style={{ padding: '16px' }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b', marginBottom: 12 }}>Dompet Baru</p>
            <input className="inp" placeholder="Nama dompet" value={wName} onChange={e => setWName(e.target.value)} style={{ marginBottom: 10 }}/>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              {(['cash','bank','ewallet'] as const).map(t => (<button key={t} onClick={() => setWType(t)} style={{ flex: 1, padding: '9px 4px', borderRadius: 11, border: `2px solid ${wType===t?WALLET_COLORS[t]:'rgba(99,102,241,0.15)'}`, background: wType===t?`${WALLET_COLORS[t]}15`:'#f8fafc', fontSize: 11, fontWeight: 600, cursor: 'pointer', color: wType===t?WALLET_COLORS[t]:'#64748b', fontFamily: 'Inter' }}>{t==='cash'?'Tunai':t==='bank'?'Bank':'E-Wallet'}</button>))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowForm(false)} style={{ flex: 1, padding: '11px', borderRadius: 12, background: '#f1f5f9', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#64748b', fontFamily: 'Inter' }}>Batal</button>
              <button onClick={addW} className="btn-primary" style={{ flex: 2, padding: '11px', fontSize: 13 }}>Simpan</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Categories Section ── */
const CategoriesSection: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { categories } = useStore();
  const expense = categories.filter(c => c.type === 'expense');
  const income  = categories.filter(c => c.type === 'income');
  const Group: React.FC<{ title: string; cats: typeof expense }> = ({ title, cats }) => (
    <div style={{ marginBottom: 20 }}>
      <p style={{ fontSize: 12, fontWeight: 700, color: '#6366f1', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>{title}</p>
      <div className="card" style={{ overflow: 'hidden' }}>
        {cats.map((cat, i) => (<React.Fragment key={cat.id}>{i>0&&<div className="divider"/>}<div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 15px' }}><div style={{ width: 36, height: 36, borderRadius: 10, background: cat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><CategoryIcon icon={cat.icon} size={16} color="white"/></div><span style={{ fontSize: 14, fontWeight: 600, color: '#1e1b4b', flex: 1 }}>{cat.name}</span></div></React.Fragment>))}
      </div>
    </div>
  );
  return (<div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}><SubHeader title="Kategori" onBack={onBack}/><div className="scroll-y" style={{ flex: 1, padding: '16px 16px 100px', background: '#f0f4ff' }}><Group title="Pengeluaran" cats={expense}/><Group title="Pemasukan" cats={income}/></div></div>);
};

/* ── Budgets Section ── */
const BudgetsSection: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { categories, budgets, addBudget, deleteBudget, getCategorySpending } = useStore();
  const dlg = useAppDialog();
  const [showForm, setShowForm] = useState(false);
  const [catId, setCatId] = useState('');
  const [limitStr, setLimitStr] = useState('');
  const month = getCurrentMonth();
  const expenseCats = categories.filter(c => c.type === 'expense');
  const monthBudgets = budgets.filter(b => b.month === month);
  const addB = async () => {
    if (!catId || !limitStr) return;
    const limit = parseInt(limitStr.replace(/\D/g, ''));
    if (!limit || limit <= 0) { await dlg.alert('Limit harus lebih dari 0', 'error'); return; }
    const res = addBudget({ categoryId: catId, limit, month });
    if (!res.success) { await dlg.alert(res.error || 'Gagal', 'error'); return; }
    setCatId(''); setLimitStr(''); setShowForm(false);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <SubHeader title={`Budget ${formatMonthFull(month)}`} onBack={onBack}/>
      <div className="scroll-y" style={{ flex: 1, padding: '16px 16px 100px', background: '#f0f4ff' }}>
        {monthBudgets.map(b => {
          const cat = categories.find(c => c.id === b.categoryId);
          const spent = getCategorySpending(b.categoryId, month);
          const pct = Math.min((spent/b.limit)*100, 100);
          const bar = pct>=90?'#f5576c':pct>=70?'#f97316':'#43e97b';
          return (
            <div key={b.id} className="card" style={{ padding: '14px 15px', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: cat?.color||'#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><CategoryIcon icon={cat?.icon||'more-horizontal'} size={16} color="white"/></div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}><span style={{ fontSize: 13, fontWeight: 600, color: '#1e1b4b' }}>{cat?.name}</span><span style={{ fontSize: 12, fontWeight: 700, color: bar }}>{Math.round(pct)}%</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11, color: '#64748b' }}>{formatRupiah(spent)}</span><span style={{ fontSize: 11, color: '#94a3b8' }}>/ {formatRupiah(b.limit)}</span></div>
                </div>
                <button onClick={async () => { const ok = await dlg.confirm('Hapus budget ini?', 'Hapus Budget'); if (!ok) return; deleteBudget(b.id); }} style={{ width: 30, height: 30, borderRadius: 8, background: '#fef2f2', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Trash2 size={13} color="#ef4444"/></button>
              </div>
              <div className="prog-track"><div className="prog-fill" style={{ width: `${pct}%`, background: bar }}/></div>
            </div>
          );
        })}
        {!showForm ? (
          <button onClick={() => setShowForm(true)} style={{ width: '100%', padding: '14px', borderRadius: 16, background: 'white', border: '2px dashed rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer', color: '#6366f1', fontSize: 14, fontWeight: 600, fontFamily: 'Inter' }}><Plus size={18} color="#6366f1"/> Tambah Budget</button>
        ) : (
          <div className="card" style={{ padding: '16px' }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b', marginBottom: 12 }}>Budget Baru</p>
            <select className="inp" value={catId} onChange={e => setCatId(e.target.value)} style={{ marginBottom: 10 }}><option value="">Pilih Kategori</option>{expenseCats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <input className="inp" type="text" placeholder="Limit (contoh: 500000)" value={limitStr} onChange={e => setLimitStr(e.target.value)} style={{ marginBottom: 14 }}/>
            <div style={{ display: 'flex', gap: 8 }}><button onClick={() => setShowForm(false)} style={{ flex: 1, padding: '11px', borderRadius: 12, background: '#f1f5f9', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#64748b', fontFamily: 'Inter' }}>Batal</button><button onClick={addB} className="btn-primary" style={{ flex: 2, padding: '11px', fontSize: 13 }}>Simpan</button></div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Goals Section ── */
const GoalsSection: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { goals, wallets, addGoal, deleteGoal, addToGoal } = useStore();
  const dlg = useAppDialog();
  const [showForm, setShowForm] = useState(false);
  const [gName, setGName] = useState(''); const [gTarget, setGTarget] = useState(''); const [gIcon, setGIcon] = useState('🎯');
  const [addingId, setAddingId] = useState<string|null>(null);
  const [addAmt, setAddAmt] = useState('');
  const [addWalletId, setAddWalletId] = useState('');
  const ICONS = [
    '🎯','🏠','🚗','📱','✈️','💍','🎓','💪','💻','🎮',
    '👜','🏖️','🎸','🏍️','📷','🛋️','💰','🌍','🎁','🏥',
  ];
  const addG = async () => {
    if (!gName||!gTarget) return;
    const target = parseInt(gTarget.replace(/\D/g,''));
    if (!target||target<=0) { await dlg.alert('Target harus lebih dari 0', 'error'); return; }
    const res = addGoal({ name: gName, targetAmount: target, currentAmount: 0, icon: gIcon, color: '#6366f1' });
    if (!res.success) { await dlg.alert(res.error || 'Gagal', 'error'); return; }
    setGName(''); setGTarget(''); setGIcon('🎯'); setShowForm(false);
  };
  const handleAddFund = async (goalId: string) => {
    const amt = parseInt(addAmt);
    if (!amt || amt <= 0) { await dlg.alert('Jumlah harus lebih dari 0', 'error'); return; }
    const wId = addWalletId || wallets[0]?.id;
    if (!wId) { await dlg.alert('Tidak ada dompet tersedia', 'error'); return; }
    const res = addToGoal(goalId, amt, wId);
    if (!res.success) { await dlg.alert(res.error || 'Gagal', 'error'); return; }
    setAddingId(null); setAddAmt(''); setAddWalletId('');
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <SubHeader title="Target Tabungan" onBack={onBack}/>
      <div className="scroll-y" style={{ flex: 1, padding: '16px 16px 100px', background: '#f0f4ff' }}>
        {goals.map(g => {
          const pct = Math.min((g.currentAmount/g.targetAmount)*100, 100);
          return (
            <div key={g.id} className="card" style={{ padding: '15px', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <div style={{ width: 48, height: 48, borderRadius: 16, background: 'linear-gradient(135deg,rgba(99,102,241,0.12),rgba(139,92,246,0.08))', border: '1.5px solid rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 26 }}>
                  {g.icon}
                </div>
                <div style={{ flex: 1 }}><p style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b', marginBottom: 1 }}>{g.name}</p><p style={{ fontSize: 12, color: '#64748b' }}>{formatRupiah(g.currentAmount)} / {formatRupiah(g.targetAmount)}</p></div>
                <button onClick={async () => { const ok = await dlg.confirm(`Hapus target "${g.name}"?`, "Hapus Target"); if (!ok) return; deleteGoal(g.id); }} style={{ width: 30, height: 30, borderRadius: 8, background: '#fef2f2', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Trash2 size={13} color="#ef4444"/></button>
              </div>
              <div className="prog-track" style={{ marginBottom: 8 }}><div className="prog-fill" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#667eea,#764ba2)' }}/></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#6366f1', fontWeight: 700 }}>{Math.round(pct)}%</span>
                {addingId === g.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', marginTop: 10 }}>
                    <input className="inp" type="number" placeholder="Jumlah dana (Rp)" value={addAmt} onChange={e => setAddAmt(e.target.value)} style={{ fontSize: 13 }}/>
                    <select className="inp" value={addWalletId || wallets[0]?.id || ''} onChange={e => setAddWalletId(e.target.value)} style={{ fontSize: 13 }}>
                      {wallets.map(w => (
                        <option key={w.id} value={w.id}>{w.name} — {formatRupiah(w.balance)}</option>
                      ))}
                    </select>
                    <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>Dana akan tercatat sebagai pengeluaran "Tabungan"</p>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => { setAddingId(null); setAddAmt(''); setAddWalletId(''); }} style={{ flex: 1, padding: '8px', borderRadius: 10, background: '#f1f5f9', border: 'none', color: '#64748b', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter' }}>Batal</button>
                      <button onClick={() => handleAddFund(g.id)} style={{ flex: 2, padding: '8px', borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', color: 'white', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter' }}>Simpan & Catat</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => { setAddingId(g.id); setAddWalletId(wallets[0]?.id || ''); }} style={{ padding: '6px 12px', borderRadius: 9, background: 'rgba(99,102,241,0.08)', border: 'none', color: '#6366f1', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter' }}>+ Tambah Dana</button>
                )}
              </div>
            </div>
          );
        })}
        {!showForm ? (
          <button onClick={() => setShowForm(true)} style={{ width: '100%', padding: '14px', borderRadius: 16, background: 'white', border: '2px dashed rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer', color: '#6366f1', fontSize: 14, fontWeight: 600, fontFamily: 'Inter' }}><Plus size={18} color="#6366f1"/> Tambah Target</button>
        ) : (
          <div className="card" style={{ padding: '16px' }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b', marginBottom: 12 }}>Target Baru</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8, marginBottom: 14 }}>
              {ICONS.map(ic => (
                <button key={ic} onClick={() => setGIcon(ic)} style={{
                  height: 52, borderRadius: 14, fontSize: 24,
                  border: `2px solid ${gIcon===ic ? '#6366f1' : 'rgba(99,102,241,0.12)'}`,
                  background: gIcon===ic ? 'rgba(99,102,241,0.1)' : 'white',
                  cursor: 'pointer',
                  boxShadow: gIcon===ic ? '0 4px 12px rgba(99,102,241,0.2)' : '0 1px 4px rgba(99,102,241,0.06)',
                  transition: 'all 0.15s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {ic}
                </button>
              ))}
            </div>
            <input className="inp" placeholder="Nama target" value={gName} onChange={e => setGName(e.target.value)} style={{ marginBottom: 10 }}/>
            <input className="inp" type="number" placeholder="Jumlah target (Rp)" value={gTarget} onChange={e => setGTarget(e.target.value)} style={{ marginBottom: 14 }}/>
            <div style={{ display: 'flex', gap: 8 }}><button onClick={() => setShowForm(false)} style={{ flex: 1, padding: '11px', borderRadius: 12, background: '#f1f5f9', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#64748b', fontFamily: 'Inter' }}>Batal</button><button onClick={addG} className="btn-primary" style={{ flex: 2, padding: '11px', fontSize: 13 }}>Simpan</button></div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Main SettingsPage ── */
const SettingsPage: React.FC = () => {
  const [section, setSection] = useState<Section>('main');
  const { currentUser, wallets, categories, budgets, goals, transactions, logout } = useStore();
  const month = getCurrentMonth();

  const Row: React.FC<{ icon: React.ReactNode; iconBg: string; title: string; subtitle?: string; right?: React.ReactNode; onClick?: () => void; danger?: boolean }> =
    ({ icon, iconBg, title, subtitle, right, onClick, danger }) => (
    <button onClick={onClick} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 13, padding: '13px 16px', background: 'none', border: 'none', cursor: onClick?'pointer':'default', textAlign: 'left', fontFamily: 'Inter' }}>
      <div style={{ width: 38, height: 38, borderRadius: 11, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}><p style={{ fontSize: 14, fontWeight: 600, color: danger?'#ef4444':'#1e1b4b', marginBottom: subtitle?2:0 }}>{title}</p>{subtitle&&<p style={{ fontSize: 12, color: '#94a3b8' }}>{subtitle}</p>}</div>
      {right||(onClick&&<ChevronRight size={16} color="#cbd5e1"/>)}
    </button>
  );

  const exportData = () => {
    const data = JSON.stringify({ wallets, categories, transactions, budgets, goals }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href=url; a.download='catetin-backup.json'; a.click(); URL.revokeObjectURL(url);
  };

  if (section==='account')    return <AccountSection    onBack={() => setSection('main')}/>;
  if (section==='wallets')    return <WalletsSection    onBack={() => setSection('main')}/>;
  if (section==='categories') return <CategoriesSection onBack={() => setSection('main')}/>;
  if (section==='budgets')    return <BudgetsSection    onBack={() => setSection('main')}/>;
  if (section==='goals')      return <GoalsSection      onBack={() => setSection('main')}/>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={{ background: 'linear-gradient(145deg,#0f0c29 0%,#302b63 50%,#24243e 100%)', padding: '48px 16px 18px', flexShrink: 0, borderRadius: '0 0 28px 28px' }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: 'white', marginBottom: 16 }}>Setelan</h1>
        <button onClick={() => setSection('account')} style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 18, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 13, cursor: 'pointer', textAlign: 'left' }}>
          <div style={{ width: 46, height: 46, borderRadius: 14, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
            {currentUser?.avatar ? <img src={currentUser.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="avatar"/> : <span style={{ fontSize: 22 }}>👤</span>}
          </div>
          <div style={{ flex: 1 }}><p style={{ fontSize: 15, fontWeight: 700, color: 'white', marginBottom: 2 }}>{currentUser?.name||'Pengguna'}</p><p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{currentUser?.email||''}</p></div>
          <ChevronRight size={16} color="rgba(255,255,255,0.4)"/>
        </button>
      </div>

      <div className="scroll-y" style={{ flex: 1, padding: '16px 16px 100px', background: '#f0f4ff' }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Kelola</p>
        <div className="card" style={{ overflow: 'hidden', marginBottom: 16 }}>
          <Row icon={<Wallet size={18} color="white"/>}    iconBg="linear-gradient(135deg,#667eea,#764ba2)" title="Dompet"          subtitle={`${wallets.length} dompet`}                                        onClick={() => setSection('wallets')}/>
          <div className="divider"/>
          <Row icon={<Tag size={18} color="white"/>}       iconBg="linear-gradient(135deg,#4facfe,#00f2fe)" title="Kategori"        subtitle={`${categories.length} kategori`}                                   onClick={() => setSection('categories')}/>
          <div className="divider"/>
          <Row icon={<Target size={18} color="white"/>}    iconBg="linear-gradient(135deg,#f093fb,#f5576c)" title="Budget"          subtitle={`${budgets.filter(b=>b.month===month).length} aktif bulan ini`}    onClick={() => setSection('budgets')}/>
          <div className="divider"/>
          <Row icon={<PiggyBank size={18} color="white"/>} iconBg="linear-gradient(135deg,#43e97b,#38f9d7)" title="Target Tabungan" subtitle={`${goals.length} target`}                                          onClick={() => setSection('goals')}/>
        </div>

        <p style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Data</p>
        <div className="card" style={{ overflow: 'hidden', marginBottom: 16 }}>
          <Row icon={<Download size={18} color="white"/>}  iconBg="linear-gradient(135deg,#667eea,#764ba2)" title="Export Backup"   subtitle="Simpan data ke file JSON"                                          onClick={exportData}/>
          <div className="divider"/>
          <Row icon={<RefreshCw size={18} color="white"/>} iconBg="linear-gradient(135deg,#f093fb,#f5576c)" title="Total Transaksi" subtitle={`${transactions.length} transaksi tersimpan`}/>
        </div>

        <p style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Akun</p>
        <div className="card" style={{ overflow: 'hidden', marginBottom: 16 }}>
          <Row icon={<LogOut size={18} color="white"/>} iconBg="linear-gradient(135deg,#f5576c,#f093fb)" title="Keluar" danger onClick={logout}/>
        </div>

        {/* ── Info Aplikasi ── */}
        <p style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Tentang Aplikasi</p>
        <div className="card" style={{ overflow: 'hidden', marginBottom: 16 }}>
          {/* App identity */}
          <div style={{ padding: '20px 16px', background: 'linear-gradient(135deg,rgba(99,102,241,0.06),rgba(139,92,246,0.04))', borderBottom: '1px solid rgba(99,102,241,0.08)', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 6px 16px rgba(99,102,241,0.35)' }}>
              <span style={{ fontSize: 26 }}>💰</span>
            </div>
            <div>
              <p style={{ fontSize: 16, fontWeight: 800, color: '#1e1b4b', marginBottom: 2 }}>Catetin</p>
              <p style={{ fontSize: 12, color: '#6366f1', fontWeight: 600 }}>v1.0.0 · Pencatatan Keuangan</p>
            </div>
          </div>

          {/* Developer */}
          <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(99,102,241,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Code2 size={15} color="white"/>
              </div>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b' }}>Pengembang</p>
            </div>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginLeft: 42 }}>Ihya' Nashirudin Abrar</p>
          </div>

          {/* Built with */}
          <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(99,102,241,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#4facfe,#00f2fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Info size={15} color="white"/>
              </div>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b' }}>Dibangun dengan</p>
            </div>
            <p style={{ fontSize: 13, color: '#64748b', marginLeft: 42, lineHeight: 1.6 }}>Vibe Coding · React + TypeScript · Capacitor · Hanya untuk proyek pribadi</p>
          </div>

          {/* License */}
          <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(99,102,241,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#43e97b,#38f9d7)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Shield size={15} color="white"/>
              </div>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b' }}>Lisensi</p>
            </div>
            <p style={{ fontSize: 13, color: '#64748b', marginLeft: 42, lineHeight: 1.6 }}>Private License · Tidak untuk distribusi komersial · Hak cipta © 2026 Ihya' Nashirudin Abrar</p>
          </div>

          {/* Contact */}
          <div style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#f093fb,#f5576c)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MailIcon size={15} color="white"/>
              </div>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b' }}>Bug / Error? Hubungi</p>
            </div>
            <a href="mailto:ihyakpati1144@gmail.com" style={{ fontSize: 13, color: '#6366f1', fontWeight: 600, marginLeft: 42, textDecoration: 'none', display: 'block' }}>
              ihyakpati1144@gmail.com
            </a>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: 11, color: '#94a3b8', marginBottom: 8 }}>
          Dibuat dengan ❤️ oleh Ihya' Nashirudin Abrar
        </p>
        <p style={{ textAlign: 'center', fontSize: 10, color: '#cbd5e1' }}>
          Catetin v1.0.0 · Offline First 🔒
        </p>
      </div>
    </div>
  );
};

export default SettingsPage;
