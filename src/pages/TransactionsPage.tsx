import React, { useState, useMemo } from 'react';
import { Search, X, Trash2, ArrowLeftRight, ArrowUpRight, ArrowDownRight, ChevronDown } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatRupiah, formatDateShort, formatDateGroup } from '../utils/format';
import { useAppDialog } from '../components/DialogProvider';

type FilterType = 'all' | 'income' | 'expense' | 'transfer';

const FILTERS: { id: FilterType; label: string; color: string; active: string }[] = [
  { id: 'all',      label: 'Semua',       color: 'rgba(255,255,255,0.08)', active: '#6366f1' },
  { id: 'expense',  label: 'Pengeluaran', color: 'rgba(255,255,255,0.08)', active: '#f5576c' },
  { id: 'income',   label: 'Pemasukan',   color: 'rgba(255,255,255,0.08)', active: '#43e97b' },
  { id: 'transfer', label: 'Transfer',    color: 'rgba(255,255,255,0.08)', active: '#667eea' },
];

const TransactionsPage: React.FC = () => {
  const [query,      setQuery]      = useState('');
  const [typeFilter, setTypeFilter] = useState<FilterType>('all');
  const [walletId,   setWalletId]   = useState('all');
  const [showWallet, setShowWallet] = useState(false);
  const [deletedTx, setDeletedTx] = useState<{ tx: { id: string; type: 'income'|'expense'|'transfer'; amount: number; categoryId: string; walletId: string; toWalletId?: string; note: string; date: string } } | null>(null);

  const { transactions, categories, wallets, deleteTransaction, addTransaction } = useStore();
  const { confirm } = useAppDialog();

  const filtered = useMemo(() => transactions.filter(tx => {
    const cat    = categories.find(c => c.id === tx.categoryId);
    const matchQ = !query || (cat?.name || '').toLowerCase().includes(query.toLowerCase()) || (tx.note || '').toLowerCase().includes(query.toLowerCase());
    const matchT = typeFilter === 'all' || tx.type === typeFilter;
    const matchW = walletId === 'all' || tx.walletId === walletId;
    return matchQ && matchT && matchW;
  }), [transactions, categories, query, typeFilter, walletId]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    filtered.forEach(tx => { const k = tx.date.slice(0, 10); if (!map.has(k)) map.set(k, []); map.get(k)!.push(tx); });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const handleDelete = async (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (!tx) return;
    const ok = await confirm('Transaksi ini akan dihapus permanen.', 'Hapus Transaksi?');
    if (!ok) return;
    deleteTransaction(id);
    setDeletedTx({ tx });
    setTimeout(() => setDeletedTx(null), 4000);
  };

  const handleUndo = () => {
    if (!deletedTx) return;
    const { tx } = deletedTx;
    addTransaction({ type: tx.type, amount: tx.amount, categoryId: tx.categoryId, walletId: tx.walletId, toWalletId: tx.toWalletId, note: tx.note, date: tx.date });
    setDeletedTx(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(145deg,#0f0c29 0%,#302b63 50%,#24243e 100%)', padding: '48px 16px 16px', flexShrink: 0, borderRadius: '0 0 28px 28px' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'white', marginBottom: 14 }}>Transaksi</h1>
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input className="inp" placeholder="Cari transaksi..." value={query} onChange={e => setQuery(e.target.value)} style={{ paddingLeft: 40, paddingRight: query ? 40 : 16, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: 'white' }} />
          {query && <button onClick={() => setQuery('')} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><X size={15} color="#94a3b8" /></button>}
        </div>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
          {FILTERS.map(f => (
            <button key={f.id} onClick={() => setTypeFilter(f.id)} style={{ flexShrink: 0, padding: '7px 14px', borderRadius: 999, border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter', background: typeFilter === f.id ? f.active : f.color, color: typeFilter === f.id ? 'white' : 'rgba(255,255,255,0.5)', transition: 'all 0.2s' }}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Wallet filter */}
      <div style={{ background: 'white', padding: '10px 16px', borderBottom: '1px solid rgba(99,102,241,0.08)', flexShrink: 0, position: 'relative' }}>
        <button onClick={() => setShowWallet(w => !w)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(99,102,241,0.06)', border: '1.5px solid rgba(99,102,241,0.15)', borderRadius: 10, padding: '7px 12px', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#6366f1', fontFamily: 'Inter' }}>
          <span>{walletId === 'all' ? 'Semua Dompet' : wallets.find(w => w.id === walletId)?.name || 'Dompet'}</span>
          <ChevronDown size={14} color="#6366f1" />
        </button>
        {showWallet && (
          <div style={{ position: 'absolute', top: '100%', left: 16, zIndex: 20, background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 32px rgba(99,102,241,0.18)', border: '1px solid rgba(99,102,241,0.1)', minWidth: 180 }}>
            {[{ id: 'all', name: 'Semua Dompet' }, ...wallets].map(w => (
              <button key={w.id} onClick={() => { setWalletId(w.id); setShowWallet(false); }} style={{ width: '100%', textAlign: 'left', padding: '12px 16px', background: walletId === w.id ? 'rgba(99,102,241,0.08)' : 'white', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500, color: walletId === w.id ? '#6366f1' : '#374151', fontFamily: 'Inter', borderBottom: '1px solid rgba(99,102,241,0.05)' }}>
                {w.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* List */}
      <div className="scroll-y" style={{ flex: 1, padding: '12px 16px 100px', background: '#f0f4ff' }} onClick={() => showWallet && setShowWallet(false)}>
        {grouped.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <p style={{ fontSize: 15, fontWeight: 600, color: '#374151', marginBottom: 4 }}>{query ? 'Tidak ditemukan' : 'Belum ada transaksi'}</p>
            <p style={{ fontSize: 13, color: '#94a3b8' }}>{query ? 'Coba kata kunci lain' : 'Tekan + untuk tambah'}</p>
          </div>
        ) : grouped.map(([date, txs]) => (
          <div key={date} style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: 0.5 }}>{formatDateGroup(date)}</span>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>{txs.length} transaksi</span>
            </div>
            <div className="card" style={{ overflow: 'hidden' }}>
              {txs.map((tx, i) => {
                const cat = categories.find(c => c.id === tx.categoryId);
                const wallet = wallets.find(w => w.id === tx.walletId);
                const isExp = tx.type === 'expense', isTrf = tx.type === 'transfer';
                const color = isExp ? '#f5576c' : isTrf ? '#667eea' : '#43e97b';
                const sign  = isExp ? '-' : isTrf ? '' : '+';
                return (
                  <React.Fragment key={tx.id}>
                    {i > 0 && <div className="divider" />}
                    <div style={{ padding: '13px 14px', display: 'flex', alignItems: 'center', gap: 11 }}>
                      <div style={{ width: 42, height: 42, borderRadius: 13, background: cat?.color || (isTrf ? '#667eea' : '#94a3b8'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {isTrf ? <ArrowLeftRight size={18} color="white" /> : tx.type === 'income' ? <ArrowUpRight size={18} color="white" /> : <ArrowDownRight size={18} color="white" />}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 13, fontWeight: 600, color: '#1e1b4b', marginBottom: 2 }}>{isTrf ? 'Transfer' : cat?.name || 'Lainnya'}</p>
                        <p style={{ fontSize: 11, color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.note || wallet?.name || formatDateShort(tx.date)}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <p style={{ fontSize: 14, fontWeight: 700, color }}>{sign}{formatRupiah(tx.amount)}</p>
                        <button onClick={() => handleDelete(tx.id)} style={{ width: 28, height: 28, borderRadius: 8, background: '#fef2f2', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                          <Trash2 size={13} color="#ef4444" />
                        </button>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Undo toast */}
      {deletedTx && (
        <div className="anim-up" style={{ position: 'absolute', bottom: 88, left: 16, right: 16, background: '#1e1b4b', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 8px 24px rgba(99,102,241,0.3)', zIndex: 200 }}>
          <span style={{ fontSize: 13, color: 'white', fontWeight: 500 }}>Transaksi dihapus</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleUndo} style={{ background: '#6366f1', border: 'none', borderRadius: 8, padding: '6px 12px', color: 'white', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter' }}>Batalkan</button>
            <button onClick={() => setDeletedTx(null)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, padding: '6px 12px', color: 'white', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter' }}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsPage;
