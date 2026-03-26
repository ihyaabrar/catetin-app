import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useStore } from '../store/useStore';
import { formatRupiah, formatMonthFull, getCurrentMonth } from '../utils/format';
import CategoryIcon from '../components/CategoryIcon';

const ReportsPage: React.FC = () => {
  const [month, setMonth] = useState(getCurrentMonth());
  const [view,  setView]  = useState<'expense' | 'income'>('expense');
  const { transactions, categories, getMonthlyIncome, getMonthlyExpense } = useStore();

  const prevMonth = () => { const [y,m] = month.split('-').map(Number); const d = new Date(y,m-2,1); setMonth(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`); };
  const nextMonth = () => { const [y,m] = month.split('-').map(Number); const d = new Date(y,m,1);   setMonth(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`); };

  const monthTx = transactions.filter(tx => tx.date.startsWith(month));
  const income  = getMonthlyIncome(month);
  const expense = getMonthlyExpense(month);
  const balance = income - expense;

  const catMap: Record<string, number> = {};
  monthTx.filter(tx => tx.type === view).forEach(tx => { catMap[tx.categoryId] = (catMap[tx.categoryId] || 0) + tx.amount; });
  const catData = Object.entries(catMap).map(([id, amount]) => {
    const cat = categories.find(c => c.id === id);
    return { name: cat?.name || 'Lainnya', amount, color: cat?.color || '#94a3b8', icon: cat?.icon || 'more-horizontal' };
  }).sort((a, b) => b.amount - a.amount).slice(0, 6);
  const totalCat = catData.reduce((s, c) => s + c.amount, 0);

  const [y, m] = month.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const weeks = Array.from({ length: 4 }, (_, w) => {
    const start = w * 7 + 1, end = Math.min(start + 6, daysInMonth);
    const wTx = monthTx.filter(tx => { const d = parseInt(tx.date.slice(8,10)); return d >= start && d <= end; });
    return { week: `M${w+1}`, income: wTx.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0), expense: wTx.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0) };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={{ background: 'linear-gradient(145deg,#0f0c29 0%,#302b63 50%,#24243e 100%)', padding: '48px 16px 20px', flexShrink: 0, borderRadius: '0 0 28px 28px' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'white', marginBottom: 16 }}>Laporan</h1>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.1)', borderRadius: 14, padding: '10px 12px' }}>
          <button onClick={prevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}><ChevronLeft size={20} color="white" /></button>
          <span style={{ fontSize: 15, fontWeight: 700, color: 'white' }}>{formatMonthFull(month)}</span>
          <button onClick={nextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}><ChevronRight size={20} color="white" /></button>
        </div>
      </div>

      <div className="scroll-y" style={{ flex: 1, padding: '16px 16px 100px', background: '#f0f4ff' }}>
        {/* Stats */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
          {[
            { label: 'Pemasukan', val: income, color: '#43e97b', grad: 'linear-gradient(135deg,#43e97b,#38f9d7)', icon: <TrendingUp size={15} color="white" /> },
            { label: 'Pengeluaran', val: expense, color: '#f5576c', grad: 'linear-gradient(135deg,#f093fb,#f5576c)', icon: <TrendingDown size={15} color="white" /> },
          ].map(s => (
            <div key={s.label} className="card" style={{ flex: 1, padding: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: s.grad, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.icon}</div>
                <span style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>{s.label}</span>
              </div>
              <p style={{ fontSize: 14, fontWeight: 800, color: s.color }}>{formatRupiah(s.val)}</p>
            </div>
          ))}
        </div>

        {/* Balance */}
        <div className="card" style={{ padding: '14px 16px', marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 30, height: 30, borderRadius: 9, background: balance >= 0 ? 'rgba(67,233,123,0.15)' : 'rgba(245,87,108,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Minus size={15} color={balance >= 0 ? '#43e97b' : '#f5576c'} />
            </div>
            <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>Selisih bulan ini</span>
          </div>
          <span style={{ fontSize: 16, fontWeight: 800, color: balance >= 0 ? '#43e97b' : '#f5576c' }}>{balance >= 0 ? '+' : ''}{formatRupiah(balance)}</span>
        </div>

        {/* Toggle */}
        <div style={{ display: 'flex', background: 'white', borderRadius: 14, padding: 4, marginBottom: 14, boxShadow: '0 2px 8px rgba(99,102,241,0.08)' }}>
          {(['expense','income'] as const).map(v => (
            <button key={v} onClick={() => setView(v)} style={{ flex: 1, padding: '9px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'Inter', background: view === v ? (v === 'expense' ? 'linear-gradient(135deg,#f093fb,#f5576c)' : 'linear-gradient(135deg,#43e97b,#38f9d7)') : 'transparent', color: view === v ? 'white' : '#94a3b8', transition: 'all 0.2s' }}>
              {v === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
            </button>
          ))}
        </div>

        {catData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', background: 'white', borderRadius: 20, border: '2px dashed rgba(99,102,241,0.15)' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>📊</div>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Belum ada data</p>
            <p style={{ fontSize: 12, color: '#94a3b8' }}>Tambah transaksi untuk melihat laporan</p>
          </div>
        ) : (
          <>
            <div className="card" style={{ padding: '16px', marginBottom: 14 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b', marginBottom: 12 }}>{view === 'expense' ? 'Pengeluaran' : 'Pemasukan'} per Kategori</p>
              <div style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={catData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="amount" paddingAngle={3}>
                      {catData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: unknown) => [formatRupiah(Number(v)), '']} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(99,102,241,0.15)', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                {catData.map((c, i) => {
                  const pct = totalCat > 0 ? (c.amount / totalCat) * 100 : 0;
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 10, background: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <CategoryIcon icon={c.icon} size={15} color="white" />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#1e1b4b' }}>{c.name}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: c.color }}>{Math.round(pct)}%</span>
                        </div>
                        <div className="prog-track"><div className="prog-fill" style={{ width: `${pct}%`, background: c.color }} /></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card" style={{ padding: '16px', marginBottom: 14 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b', marginBottom: 12 }}>Tren Mingguan</p>
              <div style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeks} barSize={14} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.08)" vertical={false} />
                    <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip formatter={(v: unknown) => formatRupiah(Number(v))} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(99,102,241,0.15)', fontSize: 12 }} />
                    <Bar dataKey="income"  name="Pemasukan"   fill="#43e97b" radius={[4,4,0,0]} />
                    <Bar dataKey="expense" name="Pengeluaran" fill="#f5576c" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 8 }}>
                {[{ color: '#43e97b', label: 'Pemasukan' }, { color: '#f5576c', label: 'Pengeluaran' }].map(l => (
                  <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: l.color }} />
                    <span style={{ fontSize: 11, color: '#64748b' }}>{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
