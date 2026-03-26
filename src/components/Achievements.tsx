import React from 'react';
import { X, Trophy, Lock } from 'lucide-react';
import { useStore } from '../store/useStore';

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  desc: string;
  check: (data: { transactions: any[]; goals: any[]; wallets: any[]; budgets: any[] }) => boolean;
}

export const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_tx',      icon: '🎉', title: 'Transaksi Pertama',    desc: 'Catat transaksi pertamamu',                    check: ({ transactions }) => transactions.length >= 1 },
  { id: 'first_income',  icon: '💵', title: 'Pemasukan Pertama',    desc: 'Catat pemasukan pertamamu',                    check: ({ transactions }) => transactions.some(t => t.type === 'income') },
  { id: 'first_saving',  icon: '🐷', title: 'Nabung Pertama',       desc: 'Tambahkan dana ke target tabungan',             check: ({ transactions }) => transactions.some(t => t.note?.startsWith('Tabungan:')) },
  { id: 'first_goal',    icon: '🎯', title: 'Punya Target',         desc: 'Buat target tabungan pertamamu',               check: ({ goals }) => goals.length >= 1 },
  { id: 'goal_done',     icon: '🏆', title: 'Target Tercapai',      desc: 'Selesaikan satu target tabungan',              check: ({ goals }) => goals.some(g => g.currentAmount >= g.targetAmount) },
  { id: 'tx_10',         icon: '📊', title: 'Rajin Mencatat',       desc: 'Catat 10 transaksi',                           check: ({ transactions }) => transactions.length >= 10 },
  { id: 'tx_50',         icon: '🌟', title: 'Master Keuangan',      desc: 'Catat 50 transaksi',                           check: ({ transactions }) => transactions.length >= 50 },
  { id: 'first_budget',  icon: '📋', title: 'Budget Pertama',       desc: 'Buat budget pertamamu',                        check: ({ budgets }) => budgets.length >= 1 },
  { id: 'multi_wallet',  icon: '👛', title: 'Multi Dompet',         desc: 'Punya lebih dari 1 dompet',                    check: ({ wallets }) => wallets.length >= 2 },
  { id: 'balance_1m',    icon: '💰', title: 'Jutawan',              desc: 'Total saldo mencapai Rp 1 juta',               check: ({ wallets }) => wallets.reduce((s, w) => s + w.balance, 0) >= 1_000_000 },
  { id: 'balance_10m',   icon: '💎', title: 'Sultan',               desc: 'Total saldo mencapai Rp 10 juta',              check: ({ wallets }) => wallets.reduce((s, w) => s + w.balance, 0) >= 10_000_000 },
  { id: 'multi_goal',    icon: '🚀', title: 'Ambisius',             desc: 'Punya 3 target tabungan sekaligus',            check: ({ goals }) => goals.length >= 3 },
  { id: 'consistent',    icon: '🔥', title: 'Konsisten',            desc: 'Catat transaksi 7 hari berturut-turut',        check: ({ transactions }) => {
    if (transactions.length < 7) return false;
    const dates = [...new Set(transactions.map(t => t.date.slice(0, 10)))].sort().reverse();
    let streak = 1;
    for (let i = 1; i < dates.length; i++) {
      const diff = (new Date(dates[i-1]).getTime() - new Date(dates[i]).getTime()) / 86400000;
      if (diff === 1) streak++; else break;
    }
    return streak >= 7;
  }},
  { id: 'no_expense_day', icon: '😇', title: 'Hemat Sehari',        desc: 'Tidak ada pengeluaran hari ini',               check: ({ transactions }) => {
    const today = new Date().toISOString().slice(0, 10);
    return transactions.length > 0 && !transactions.some(t => t.type === 'expense' && t.date.startsWith(today));
  }},
  { id: 'transfer_first', icon: '🔄', title: 'Transfer Pertama',    desc: 'Lakukan transfer antar dompet',                check: ({ transactions }) => transactions.some(t => t.type === 'transfer') },
];

const AchievementsPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { transactions, goals, wallets, budgets } = useStore();
  const data = { transactions, goals, wallets, budgets };

  const unlocked = ALL_ACHIEVEMENTS.filter(a => a.check(data));
  const locked   = ALL_ACHIEVEMENTS.filter(a => !a.check(data));

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 200 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(15,12,41,0.6)', backdropFilter: 'blur(4px)' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: '#f0f4ff', borderRadius: '28px 28px 0 0', height: '88dvh', display: 'flex', flexDirection: 'column', zIndex: 201 }}>

        {/* Header */}
        <div style={{ background: 'linear-gradient(145deg,#0f0c29,#302b63)', borderRadius: '28px 28px 0 0', padding: '16px 18px 20px', flexShrink: 0 }}>
          <div style={{ width: 36, height: 4, background: 'rgba(255,255,255,0.3)', borderRadius: 2, margin: '0 auto 16px' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 11, background: 'rgba(251,191,36,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Trophy size={18} color="#fbbf24" />
              </div>
              <div>
                <p style={{ fontSize: 16, fontWeight: 800, color: 'white' }}>Pencapaian</p>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{unlocked.length}/{ALL_ACHIEVEMENTS.length} terbuka</p>
              </div>
            </div>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,0.12)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={16} color="white" />
            </button>
          </div>

          {/* Progress bar */}
          <div style={{ marginTop: 14, height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${(unlocked.length / ALL_ACHIEVEMENTS.length) * 100}%`, background: 'linear-gradient(90deg,#fbbf24,#f59e0b)', borderRadius: 3, transition: 'width 0.6s ease' }} />
          </div>
        </div>

        <div className="scroll-y" style={{ flex: 1, padding: '16px 16px 32px' }}>

          {/* Unlocked */}
          {unlocked.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>✅ Terbuka ({unlocked.length})</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {unlocked.map(a => (
                  <div key={a.id} className="card" style={{ padding: '13px 15px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 46, height: 46, borderRadius: 14, background: 'linear-gradient(135deg,rgba(251,191,36,0.15),rgba(245,158,11,0.1))', border: '1.5px solid rgba(251,191,36,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
                      {a.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b', marginBottom: 2 }}>{a.title}</p>
                      <p style={{ fontSize: 11, color: '#64748b' }}>{a.desc}</p>
                    </div>
                    <div style={{ width: 24, height: 24, borderRadius: 999, background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontSize: 12 }}>⭐</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Locked */}
          {locked.length > 0 && (
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>🔒 Terkunci ({locked.length})</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {locked.map(a => (
                  <div key={a.id} className="card" style={{ padding: '13px 15px', display: 'flex', alignItems: 'center', gap: 12, opacity: 0.6 }}>
                    <div style={{ width: 46, height: 46, borderRadius: 14, background: '#f1f5f9', border: '1.5px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Lock size={18} color="#94a3b8" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#64748b', marginBottom: 2 }}>{a.title}</p>
                      <p style={{ fontSize: 11, color: '#94a3b8' }}>{a.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {unlocked.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🏆</div>
              <p style={{ fontSize: 15, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Belum ada pencapaian</p>
              <p style={{ fontSize: 13, color: '#94a3b8' }}>Mulai catat transaksi untuk membuka pencapaian!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AchievementsPanel;
