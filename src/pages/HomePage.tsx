import React, { useState } from 'react';
import { Eye, EyeOff, ChevronRight, Plus, ArrowUpRight, ArrowDownRight, ArrowLeftRight, Wallet, Landmark, Smartphone, Trophy } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatRupiah, formatRupiahFull, getCurrentMonth, formatDate } from '../utils/format';
import CategoryIcon from '../components/CategoryIcon';
import AchievementsPanel, { ALL_ACHIEVEMENTS } from '../components/Achievements';

const WALLET_GRADS: Record<string, string> = {
  cash: 'linear-gradient(135deg,#667eea,#764ba2)',
  bank: 'linear-gradient(135deg,#f093fb,#f5576c)',
  ewallet: 'linear-gradient(135deg,#4facfe,#00f2fe)',
};
const WALLET_ICONS: Record<string, React.ReactNode> = {
  cash: <Wallet size={18} color="white"/>, bank: <Landmark size={18} color="white"/>, ewallet: <Smartphone size={18} color="white"/>,
};

const Section: React.FC<{ title: string; action?: string; onAction?: () => void; children: React.ReactNode }> = ({ title, action, onAction, children }) => (
  <div style={{ marginBottom: 22 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e1b4b' }}>{title}</h3>
      {action && onAction && <button onClick={onAction} style={{ display: 'flex', alignItems: 'center', gap: 3, background: 'none', border: 'none', cursor: 'pointer' }}><span style={{ fontSize: 12, color: '#6366f1', fontWeight: 600 }}>{action}</span><ChevronRight size={14} color="#6366f1"/></button>}
    </div>
    {children}
  </div>
);

const HomePage: React.FC = () => {
  const [hide, setHide] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const { currentUser, wallets, transactions, categories, goals, budgets, getTotalBalance, getMonthlyIncome, getMonthlyExpense, getCategorySpending, setActiveTab, setShowAddTransaction } = useStore();
  const total = getTotalBalance(), income = getMonthlyIncome(), expense = getMonthlyExpense(), month = getCurrentMonth();
  const recent = transactions.slice(0, 5);
  const activeBudgets = budgets.filter(b => b.month === month).map(b => {
    const cat = categories.find(c => c.id === b.categoryId);
    const spent = getCategorySpending(b.categoryId, month);
    return { ...b, cat, spent, pct: Math.min((spent / b.limit) * 100, 100) };
  }).filter(b => b.cat).slice(0, 3);

  // Count unlocked achievements
  const unlockedCount = ALL_ACHIEVEMENTS.filter(a => a.check({ transactions, goals, wallets, budgets })).length;

  return (
    <div className="scroll-y" style={{ flex: 1, background: '#f0f4ff' }}>
      {showAchievements && <AchievementsPanel onClose={() => setShowAchievements(false)} />}
      <div style={{ background: 'linear-gradient(145deg,#0f0c29 0%,#302b63 50%,#24243e 100%)', padding: '52px 20px 32px', borderRadius: '0 0 32px 32px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'rgba(99,102,241,0.15)', top: -60, right: -40, pointerEvents: 'none' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, position: 'relative' }}>
          {/* Avatar + greeting */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 42, height: 42, borderRadius: 14, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
              {currentUser?.avatar
                ? <img src={currentUser.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="avatar" />
                : <span style={{ fontSize: 18 }}>👤</span>}
            </div>
            <div>
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>Selamat datang</p>
              <p style={{ fontSize: 15, fontWeight: 700, color: 'white' }}>{currentUser?.name?.split(' ')[0] || 'Pengguna'}</p>
            </div>
          </div>
          {/* Right buttons — Tambah + Achievement */}
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setShowAddTransaction(true)} style={{ height: 36, padding: '0 16px', borderRadius: 999, background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Plus size={13} /> Tambah
            </button>
            <button onClick={() => setShowAchievements(true)} style={{ width: 36, height: 36, borderRadius: 11, background: 'rgba(251,191,36,0.15)', border: '1px solid rgba(251,191,36,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }}>
              <Trophy size={16} color="#fbbf24" />
              {unlockedCount > 0 && (
                <div style={{ position: 'absolute', top: -4, right: -4, width: 16, height: 16, borderRadius: 999, background: '#fbbf24', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 9, fontWeight: 800, color: '#78350f' }}>{unlockedCount}</span>
                </div>
              )}
            </button>
          </div>
        </div>
        <div style={{ background: 'linear-gradient(135deg,rgba(99,102,241,0.3),rgba(139,92,246,0.2))', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 24, padding: '20px 20px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', fontWeight: 500, letterSpacing: 0.5, textTransform: 'uppercase' }}>Total Saldo</p>
            <button onClick={() => setHide(h => !h)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>{hide ? <EyeOff size={16} color="rgba(255,255,255,0.5)"/> : <Eye size={16} color="rgba(255,255,255,0.5)"/>}</button>
          </div>
          <p style={{ fontSize: 34, fontWeight: 900, color: 'white', letterSpacing: -1.5, marginBottom: 18 }}>{hide ? '••••••••' : formatRupiahFull(total)}</p>
          <div style={{ display: 'flex', gap: 10 }}>
            {[{ label: 'Pemasukan', val: income, color: '#34d399', icon: <ArrowUpRight size={14} color="#34d399"/>, bg: 'rgba(52,211,153,0.12)' }, { label: 'Pengeluaran', val: expense, color: '#f87171', icon: <ArrowDownRight size={14} color="#f87171"/>, bg: 'rgba(248,113,113,0.12)' }].map(p => (
              <div key={p.label} style={{ flex: 1, background: p.bg, borderRadius: 14, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>{p.icon}<span style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', fontWeight: 500 }}>{p.label}</span></div>
                <p style={{ fontSize: 13, fontWeight: 800, color: 'white' }}>{hide ? '•••' : formatRupiah(p.val)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ padding: '20px 16px 110px' }}>
        <Section title="Dompet Saya" action="Kelola" onAction={() => setActiveTab('settings')}>
          <div className="scroll-x" style={{ display: 'flex', gap: 12, paddingBottom: 4 }}>
            {wallets.map(w => (
              <div key={w.id} style={{ flexShrink: 0, minWidth: 150, borderRadius: 20, padding: '16px', background: WALLET_GRADS[w.type] || 'linear-gradient(135deg,#667eea,#764ba2)', boxShadow: '0 8px 24px rgba(102,126,234,0.35)', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', top: -20, right: -20 }} />
                <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>{WALLET_ICONS[w.type]}</div>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', marginBottom: 3, fontWeight: 500 }}>{w.name}</p>
                <p style={{ fontSize: 17, fontWeight: 800, color: 'white' }}>{hide ? '•••' : formatRupiah(w.balance)}</p>
              </div>
            ))}
            <button onClick={() => setActiveTab('settings')} style={{ flexShrink: 0, minWidth: 90, borderRadius: 20, padding: '16px', background: 'white', border: '2px dashed rgba(99,102,241,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer' }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(99,102,241,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plus size={18} color="#6366f1"/></div>
              <span style={{ fontSize: 11, color: '#6366f1', fontWeight: 600 }}>Tambah</span>
            </button>
          </div>
        </Section>
        <Section title="Aksi Cepat">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {([{ label: 'Pengeluaran', icon: ArrowDownRight, grad: 'linear-gradient(135deg,#f093fb,#f5576c)', shadow: 'rgba(245,87,108,0.35)' }, { label: 'Pemasukan', icon: ArrowUpRight, grad: 'linear-gradient(135deg,#43e97b,#38f9d7)', shadow: 'rgba(67,233,123,0.35)' }, { label: 'Transfer', icon: ArrowLeftRight, grad: 'linear-gradient(135deg,#667eea,#764ba2)', shadow: 'rgba(102,126,234,0.35)' }] as const).map(({ label, icon: Icon, grad, shadow }) => (
              <button key={label} onClick={() => setShowAddTransaction(true)} style={{ background: 'white', borderRadius: 18, padding: '16px 8px', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, boxShadow: '0 2px 12px rgba(99,102,241,0.08)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: grad, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 6px 16px ${shadow}` }}><Icon size={20} color="white"/></div>
                <span style={{ fontSize: 11, fontWeight: 600, color: '#374151' }}>{label}</span>
              </button>
            ))}
          </div>
        </Section>
        {activeBudgets.length > 0 && (
          <Section title="Budget Bulan Ini" action="Lihat Semua" onAction={() => setActiveTab('settings')}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activeBudgets.map(b => {
                const bar = b.pct >= 90 ? '#f5576c' : b.pct >= 70 ? '#f97316' : '#43e97b';
                return (
                  <div key={b.id} className="card" style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 11, background: b.cat?.color || '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><CategoryIcon icon={b.cat?.icon || 'more-horizontal'} size={16} color="white"/></div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}><span style={{ fontSize: 13, fontWeight: 600, color: '#1e1b4b' }}>{b.cat?.name}</span><span style={{ fontSize: 12, fontWeight: 700, color: bar }}>{Math.round(b.pct)}%</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11, color: '#64748b' }}>{formatRupiah(b.spent)}</span><span style={{ fontSize: 11, color: '#94a3b8' }}>/ {formatRupiah(b.limit)}</span></div>
                      </div>
                    </div>
                    <div className="prog-track"><div className="prog-fill" style={{ width: `${b.pct}%`, background: bar }}/></div>
                  </div>
                );
              })}
            </div>
          </Section>
        )}
        {goals.length > 0 && (
          <Section title="Target Tabungan" action="Lihat Semua" onAction={() => setActiveTab('settings')}>
            <div className="scroll-x" style={{ display: 'flex', gap: 12, paddingBottom: 4 }}>
              {goals.slice(0, 3).map(g => {
                const pct = Math.min((g.currentAmount / g.targetAmount) * 100, 100);
                return (
                  <div key={g.id} style={{ flexShrink: 0, minWidth: 160, borderRadius: 20, background: 'white', padding: '16px', boxShadow: '0 2px 12px rgba(99,102,241,0.08)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <div style={{ width: 38, height: 38, borderRadius: 12, background: 'linear-gradient(135deg,rgba(99,102,241,0.1),rgba(139,92,246,0.07))', border: '1.5px solid rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 20 }}>{g.icon}</div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#1e1b4b' }}>{g.name}</span>
                    </div>
                    <p style={{ fontSize: 15, fontWeight: 800, color: '#6366f1', marginBottom: 2 }}>{formatRupiah(g.currentAmount)}</p>
                    <p style={{ fontSize: 10, color: '#94a3b8', marginBottom: 8 }}>dari {formatRupiah(g.targetAmount)}</p>
                    <div className="prog-track"><div className="prog-fill" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#667eea,#764ba2)' }}/></div>
                    <p style={{ fontSize: 11, color: '#6366f1', fontWeight: 700, marginTop: 4 }}>{Math.round(pct)}%</p>
                  </div>
                );
              })}
            </div>
          </Section>
        )}
        <Section title="Transaksi Terbaru" action="Lihat Semua" onAction={() => setActiveTab('transactions')}>
          {recent.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 20px', background: 'white', borderRadius: 20, border: '2px dashed rgba(99,102,241,0.15)' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>📭</div>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Belum ada transaksi</p>
              <p style={{ fontSize: 12, color: '#94a3b8' }}>Tekan + untuk menambah transaksi</p>
            </div>
          ) : (
            <div className="card" style={{ overflow: 'hidden' }}>
              {recent.map((tx, i) => {
                const cat = categories.find(c => c.id === tx.categoryId);
                const isExp = tx.type === 'expense', isTrf = tx.type === 'transfer';
                const color = isExp ? '#f5576c' : isTrf ? '#667eea' : '#43e97b';
                const sign = isExp ? '-' : isTrf ? '' : '+';
                return (
                  <React.Fragment key={tx.id}>
                    {i > 0 && <div className="divider"/>}
                    <div style={{ padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 42, height: 42, borderRadius: 13, background: cat?.color || (isTrf ? '#667eea' : '#94a3b8'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {isTrf ? <ArrowLeftRight size={18} color="white"/> : <CategoryIcon icon={cat?.icon || 'more-horizontal'} size={18} color="white"/>}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 13, fontWeight: 600, color: '#1e1b4b', marginBottom: 2 }}>{isTrf ? 'Transfer' : cat?.name || 'Lainnya'}</p>
                        <p style={{ fontSize: 11, color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.note || formatDate(tx.date)}</p>
                      </div>
                      <p style={{ fontSize: 14, fontWeight: 700, color, flexShrink: 0 }}>{sign}{formatRupiah(tx.amount)}</p>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </Section>
      </div>
    </div>
  );
};

export default HomePage;