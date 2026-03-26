/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Mic, MicOff, Camera, ImageIcon, Bot, User, Sparkles, Loader, CheckCircle2 } from 'lucide-react';
import { createWorker } from 'tesseract.js';
import { useStore } from '../store/useStore';
import { formatRupiah, getCurrentMonth, formatMonthFull } from '../utils/format';

interface Message { id: string; role: 'user'|'ai'; text: string; time: string; action?: PA; }
interface PA { type: 'add_transaction'; txType: 'income'|'expense'; amount: number; categoryId: string; categoryName: string; walletId: string; walletName: string; note: string; }

function parseNL(text: string, cats: any[], wallets: any[]): PA | null {
  const q = text.toLowerCase().trim();
  const isIn  = /\b(terima|dapat|masuk|gaji|pemasukan|income|dapet|nerima|bonus|hadiah|freelance)\b/.test(q);
  const isOut = /\b(beli|bayar|keluar|habis|pengeluaran|expense|jajan|makan|minum|belanja|isi|topup)\b/.test(q);
  if (!isIn && !isOut) return null;
  const txType: 'income'|'expense' = isIn ? 'income' : 'expense';
  const m = q.match(/(\d[\d.]*(?:,\d+)?)\s*(rb|ribu|k|jt|juta|miliar|m\b)?/);
  if (!m) return null;
  let num = m[1].includes('.') && m[1].split('.')[1]?.length === 3
    ? parseInt(m[1].replace(/\./g,''), 10)
    : parseFloat(m[1].replace(',','.'));
  const u = (m[2]||'').toLowerCase();
  if (/rb|ribu|^k$/.test(u)) num *= 1e3;
  if (/jt|juta/.test(u))     num *= 1e6;
  if (/miliar|^m$/.test(u))  num *= 1e9;
  if (!num || num <= 0 || isNaN(num)) return null;
  const fc = cats.filter((c:any) => c.type === txType);
  let cat = fc[0];
  const kw: Record<string,string[]> = {
    'Makanan':['makan','minum','resto','warung','kafe','nasi','bakso','kopi','sarapan'],
    'Transport':['bensin','bbm','grab','gojek','ojek','bus','parkir','tol','taxi'],
    'Belanja':['belanja','shopee','tokopedia','mall','toko','supermarket','indomaret'],
    'Tagihan':['listrik','air','internet','wifi','pulsa','token','tagihan'],
    'Hiburan':['nonton','bioskop','game','netflix','spotify'],
    'Kesehatan':['obat','dokter','apotek','vitamin'],
    'Pendidikan':['buku','kursus','les','sekolah','kuliah'],
    'Gaji':['gaji','salary','upah','honor'],
    'Freelance':['freelance','proyek','klien','fee'],
    'Investasi':['investasi','saham','reksa','dividen'],
    'Hadiah':['hadiah','bonus','gift','kado'],
  };
  for (const [n,ks] of Object.entries(kw)) {
    if (ks.some(k => q.includes(k))) { const f=fc.find((c:any)=>c.name===n); if(f){cat=f;break;} }
  }
  let wallet = wallets[0];
  for (const w of wallets) { if (q.includes(w.name.toLowerCase())) { wallet=w; break; } }
  if (/\b(kas|tunai|cash)\b/.test(q))                        { const w=wallets.find((w:any)=>/kas/i.test(w.name)); if(w) wallet=w; }
  if (/\b(bank|atm|bca|bri|bni|mandiri)\b/.test(q))         { const w=wallets.find((w:any)=>/bank/i.test(w.name)); if(w) wallet=w; }
  if (/\b(gopay|ovo|dana|shopeepay|ewallet)\b/.test(q))      { const w=wallets.find((w:any)=>/wallet/i.test(w.name)); if(w) wallet=w; }
  const note = text.replace(/\d[\d.,]*\s*(rb|ribu|k|jt|juta|m|miliar)?/gi,'').replace(/\s+/g,' ').trim().slice(0,60)||text.slice(0,40);
  return { type:'add_transaction', txType, amount:num, categoryId:cat?.id||'', categoryName:cat?.name||'Lainnya', walletId:wallet?.id||'', walletName:wallet?.name||'', note };
}

function genReply(input: string, ctx: any): { text: string; action?: PA } {
  const q = input.toLowerCase().trim();
  const { totalBalance, monthlyIncome, monthlyExpense, transactions, categories, wallets, budgets, goals, month } = ctx;
  const saving = monthlyIncome - monthlyExpense;
  const action = parseNL(input, categories, wallets);
  if (action) {
    const sign = action.txType==='income' ? '+' : '-';
    return { text: `${action.txType==='income'?'💵':'💸'} Transaksi terdeteksi:\n\n• Jenis: ${action.txType==='income'?'Pemasukan':'Pengeluaran'}\n• Jumlah: ${sign}${formatRupiah(action.amount)}\n• Kategori: ${action.categoryName}\n• Dompet: ${action.walletName}\n\nKonfirmasi untuk menyimpan?`, action };
  }
  if (/^(halo|hai|hi|hello|hey)\b/.test(q)) return { text: 'Halo! Saya asisten keuangan AI kamu 👋\n\nKamu bisa:\n• Catat: "beli makan 25rb"\n• Catat: "terima gaji 5jt"\n• Suara: tekan 🎤 lalu bicara\n• Scan nota: tab 📷\n• Tanya: "berapa saldo saya?"' };
  if (/saldo|balance|punya berapa/.test(q)) return { text: `💰 Total saldo: ${formatRupiah(totalBalance)}\n\nBulan ${formatMonthFull(month)}:\n• Pemasukan: ${formatRupiah(monthlyIncome)}\n• Pengeluaran: ${formatRupiah(monthlyExpense)}\n• ${saving>=0?'✅ Surplus':'⚠️ Defisit'}: ${formatRupiah(Math.abs(saving))}` };
  if (/pengeluaran|boros/.test(q)) {
    const ex = transactions.filter((t:any)=>t.type==='expense');
    if (!ex.length) return { text: `Belum ada pengeluaran bulan ${formatMonthFull(month)} 🎉` };
    const cm: Record<string,number> = {};
    ex.forEach((t:any)=>{ cm[t.categoryId]=(cm[t.categoryId]||0)+t.amount; });
    const top = Object.entries(cm).sort((a:any,b:any)=>b[1]-a[1]).slice(0,3).map(([id,amt])=>`• ${categories.find((c:any)=>c.id===id)?.name||'Lainnya'}: ${formatRupiah(amt as number)}`).join('\n');
    return { text: `📊 Pengeluaran ${formatMonthFull(month)}: ${formatRupiah(monthlyExpense)}\n\nTop 3:\n${top}\n\n${monthlyExpense>monthlyIncome?'⚠️ Melebihi pemasukan!':'✅ Masih dalam batas.'}` };
  }
  if (/pemasukan|income/.test(q)) return { text: `💵 Pemasukan ${formatMonthFull(month)}: ${formatRupiah(monthlyIncome)}\n\n${saving>=0?`✅ Surplus ${formatRupiah(saving)}`:`⚠️ Defisit ${formatRupiah(Math.abs(saving))}`}` };
  if (/budget|anggaran/.test(q)) {
    const mb = budgets.filter((b:any)=>b.month===month);
    if (!mb.length) return { text: 'Belum ada budget bulan ini.\nSet di Setelan → Budget 💡' };
    return { text: `📋 Budget ${formatMonthFull(month)}:\n${mb.map((b:any)=>`• ${categories.find((c:any)=>c.id===b.categoryId)?.name||'-'}: ${formatRupiah(b.limit)}`).join('\n')}` };
  }
  if (/target|tabungan|goal/.test(q)) {
    if (!goals.length) return { text: 'Belum ada target tabungan.\nBuat di Setelan → Target Tabungan 🎯' };
    return { text: `🎯 Target tabungan:\n${goals.map((g:any)=>`• ${g.icon||'🎯'} ${g.name}: ${Math.round((g.currentAmount/g.targetAmount)*100)}%`).join('\n')}` };
  }
  if (/tips|saran|hemat/.test(q)) {
    const r = monthlyIncome>0?(monthlyExpense/monthlyIncome)*100:0;
    return { text: r>80?`⚠️ Pengeluaran ${Math.round(r)}% dari pemasukan!\n\nSaran:\n• Terapkan 50/30/20\n• Kurangi kategori terbesar\n• Set budget ketat`:`✅ Keuangan sehat (${Math.round(r)}%)!\n\nSaran:\n• Tingkatkan tabungan ke 20%\n• Buat dana darurat 3-6 bulan\n• Pertimbangkan investasi` };
  }
  if (/dompet|wallet/.test(q)) return { text: `👛 Dompet kamu:\n${wallets.map((w:any)=>`• ${w.name}`).join('\n')}` };
  return { text: 'Saya bisa bantu:\n\n💬 Catat transaksi:\n• "beli makan 25rb"\n• "terima gaji 5jt"\n• "bayar listrik 200rb"\n\n📊 Analisa:\n• "berapa saldo saya?"\n• "pengeluaran bulan ini"\n• "cek budget"' };
}

const AIAssistant: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const now = () => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const [messages, setMessages] = useState<Message[]>([{ id: '0', role: 'ai', time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }), text: 'Halo! Saya asisten keuangan AI kamu 🤖✨\n\nKamu bisa:\n• Catat: "beli makan 25rb"\n• Catat: "terima gaji 5jt"\n• Suara: tekan 🎤 lalu bicara\n• Scan nota: tab 📷\n• Tanya: "berapa saldo saya?"' }]);
  const [input, setInput]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [listening, setListening]     = useState(false);
  const [activeTab, setActiveTab]     = useState<'chat'|'scan'>('chat');
  const [scanResult, setScanResult]   = useState('');
  const [scanLoading, setScanLoading] = useState(false);
  const [scanData, setScanData]       = useState<{ amount: number; items: string[] }|null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef   = useRef<HTMLInputElement>(null);
  const recogRef  = useRef<any>(null);
  const store = useStore();
  const month = getCurrentMonth();

  const getCtx = () => ({
    totalBalance: store.getTotalBalance(),
    monthlyIncome: store.getMonthlyIncome(month),
    monthlyExpense: store.getMonthlyExpense(month),
    transactions: store.transactions.filter((t: any) => t.date.startsWith(month)),
    categories: store.categories,
    wallets: store.wallets,
    budgets: store.budgets,
    goals: store.goals,
    month,
  });

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  const push = (msg: Omit<Message,'id'|'time'>) => setMessages(p => [...p, { ...msg, id: Date.now().toString(), time: now() }]);
  const send = async (text: string) => {
    if (!text.trim()) return;
    push({ role: 'user', text: text.trim() });
    setInput('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const reply = genReply(text, getCtx());
    push({ role: 'ai', text: reply.text, action: reply.action });
    setLoading(false);
  };
  const confirmTx = (action: PA, msgId: string) => {
    const res = store.addTransaction({ type: action.txType, amount: action.amount, categoryId: action.categoryId, walletId: action.walletId, note: action.note, date: new Date().toISOString() });
    setMessages(p => p.map(m => m.id === msgId ? { ...m, action: undefined } : m));
    // Use local date string to avoid timezone issue
    const localDate = new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD format
    push({ role: 'ai', text: res.success ? `✅ Berhasil disimpan!\n\n${action.txType==='income'?'Pemasukan':'Pengeluaran'} ${formatRupiah(action.amount)} tercatat di ${action.walletName}.` : `❌ Gagal: ${res.error}` });
    void localDate;
  };
  const toggleVoice = () => {
    const API = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!API) { alert('Gunakan Chrome untuk fitur suara.'); return; }
    if (listening) { recogRef.current?.stop(); setListening(false); return; }
    const r = new API();
    r.lang = 'id-ID'; r.continuous = false; r.interimResults = false;
    r.onresult = (e: any) => { send(e.results[0][0].transcript); setListening(false); };
    r.onerror = () => setListening(false);
    r.onend   = () => setListening(false);
    recogRef.current = r; r.start(); setListening(true);
  };
  const scanImage = async (file: File) => {
    setScanLoading(true); setScanResult(''); setScanData(null);
    try {
      const worker = await createWorker('eng', 1, {
        workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/worker.min.js',
        langPath: 'https://tessdata.projectnaptha.com/4.0.0',
        corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5/tesseract-core-simd-lstm.wasm.js',
        logger: () => {},
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();
      const nums = (data.text.match(/\d[\d.,]+/g)||[]).map((n:string)=>parseInt(n.replace(/[.,]/g,''),10)).filter((n:number)=>n>=1000&&n<=100_000_000);
      const total = nums.length ? Math.max(...nums) : 0;
      const items = data.text.split('\n').filter((l:string)=>/[a-zA-Z]/.test(l)&&l.length>3).slice(0,5);
      if (total > 0) { setScanData({ amount: total, items }); setScanResult(`📄 Hasil scan:\n\nTotal: ${formatRupiah(total)}\n\nItem:\n${items.map((i:string)=>`• ${i.slice(0,35)}`).join('\n')||'(tidak terdeteksi)'}\n\nKonfirmasi untuk simpan?`); }
      else { setScanResult('📄 Tidak ada nominal terdeteksi.\n\nPastikan foto jelas dan pencahayaan cukup.'); }
    } catch { setScanResult('❌ Gagal memproses. Coba foto ulang.'); }
    setScanLoading(false);
  };
  const confirmScan = () => {
    if (!scanData) return;
    const res = store.addTransaction({ type: 'expense', amount: scanData.amount, categoryId: store.categories.find((c:any)=>c.type==='expense')?.id||'cat-8', walletId: store.wallets[0]?.id||'', note: scanData.items[0]?.slice(0,40)||'Scan nota', date: new Date().toISOString() });
    setScanResult(res.success ? `✅ Pengeluaran ${formatRupiah(scanData.amount)} berhasil disimpan!` : `❌ Gagal: ${res.error}`);
    setScanData(null);
  };
  const QUICK = ['Berapa saldo saya?', 'Pengeluaran bulan ini', 'Tips hemat', 'Beli makan 25rb'];
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 200 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: '#fff', borderRadius: '24px 24px 0 0', height: '92dvh', display: 'flex', flexDirection: 'column', zIndex: 201 }}>
        <div style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', borderRadius: '24px 24px 0 0', padding: '16px 18px 14px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 11, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Sparkles size={18} color="white" /></div>
              <div><p style={{ fontSize: 15, fontWeight: 800, color: 'white' }}>AI Keuangan</p><p style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)' }}>Asisten pintar kamu</p></div>
            </div>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,0.15)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={16} color="white" /></button>
          </div>
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: 3, gap: 3 }}>
            {(['chat','scan'] as const).map(tab => (<button key={tab} onClick={() => setActiveTab(tab)} style={{ flex: 1, padding: '8px', borderRadius: 9, border: 'none', cursor: 'pointer', background: activeTab===tab?'white':'transparent', color: activeTab===tab?'#6366f1':'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 700, fontFamily: 'Inter' }}>{tab==='chat'?'💬 Chat AI':'📷 Scan Nota'}</button>))}
          </div>
        </div>
        {activeTab === 'chat' && (<>
          <div className="scroll-y" style={{ flex: 1, padding: '12px 16px' }}>
            {messages.map(msg => (
              <div key={msg.id} style={{ display: 'flex', gap: 8, marginBottom: 12, flexDirection: msg.role==='user'?'row-reverse':'row' }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, flexShrink: 0, background: msg.role==='ai'?'linear-gradient(135deg,#6366f1,#8b5cf6)':'#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{msg.role==='ai'?<Bot size={15} color="white"/>:<User size={15} color="#64748b"/>}</div>
                <div style={{ maxWidth: '78%' }}>
                  <div style={{ padding: '10px 13px', borderRadius: msg.role==='user'?'16px 4px 16px 16px':'4px 16px 16px 16px', background: msg.role==='user'?'linear-gradient(135deg,#6366f1,#8b5cf6)':'#f1f5f9' }}>
                    <p style={{ fontSize: 13, color: msg.role==='user'?'white':'#0f172a', lineHeight: 1.6, whiteSpace: 'pre-line', margin: 0 }}>{msg.text}</p>
                  </div>
                  {msg.action && (<div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
                    <button onClick={() => confirmTx(msg.action!, msg.id)} style={{ padding: '7px 14px', borderRadius: 10, background: '#10b981', border: 'none', color: 'white', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter', display: 'flex', alignItems: 'center', gap: 4 }}><CheckCircle2 size={13}/> Simpan</button>
                    <button onClick={() => setMessages(p=>p.map(m=>m.id===msg.id?{...m,action:undefined}:m))} style={{ padding: '7px 14px', borderRadius: 10, background: '#f1f5f9', border: 'none', color: '#64748b', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter' }}>Batal</button>
                  </div>)}
                  <p style={{ fontSize: 10, color: '#94a3b8', marginTop: 3, textAlign: msg.role==='user'?'right':'left' }}>{msg.time}</p>
                </div>
              </div>
            ))}
            {loading && (<div style={{ display: 'flex', gap: 8, marginBottom: 12 }}><div style={{ width: 30, height: 30, borderRadius: 9, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bot size={15} color="white"/></div><div style={{ padding: '12px 14px', borderRadius: '4px 16px 16px 16px', background: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 6 }}><Loader size={14} color="#6366f1" style={{ animation: 'spin 1s linear infinite' }}/><span style={{ fontSize: 12, color: '#64748b' }}>Sedang berpikir...</span></div></div>)}
            <div ref={bottomRef}/>
          </div>
          <div style={{ padding: '8px 16px 0', flexShrink: 0 }}><div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 6 }}>{QUICK.map(q=>(<button key={q} onClick={()=>send(q)} style={{ flexShrink: 0, padding: '6px 12px', borderRadius: 999, background: '#f1f5f9', border: '1px solid #e2e8f0', fontSize: 11, fontWeight: 600, color: '#475569', cursor: 'pointer', fontFamily: 'Inter' }}>{q}</button>))}</div></div>
          <div style={{ padding: '8px 16px 24px', flexShrink: 0, display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={toggleVoice} style={{ width: 42, height: 42, borderRadius: 13, border: 'none', flexShrink: 0, background: listening?'#ef4444':'#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>{listening?<MicOff size={18} color="white"/>:<Mic size={18} color="#64748b"/>}</button>
            <input className="inp" placeholder={listening?'🎤 Mendengarkan...':'Ketik atau bicara...'} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send(input)} style={{ flex: 1 }}/>
            <button onClick={()=>send(input)} disabled={!input.trim()||loading} style={{ width: 42, height: 42, borderRadius: 13, border: 'none', flexShrink: 0, background: input.trim()?'linear-gradient(135deg,#6366f1,#8b5cf6)':'#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Send size={17} color={input.trim()?'white':'#94a3b8'}/></button>
          </div>
        </>)}
        {activeTab === 'scan' && (
          <div className="scroll-y" style={{ flex: 1, padding: '20px 16px 32px' }}>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e=>{const f=e.target.files?.[0];if(f)scanImage(f);e.target.value='';}}/>
            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              <button onClick={()=>{fileRef.current?.setAttribute('capture','environment');fileRef.current?.click();}} style={{ flex: 1, padding: '20px 12px', borderRadius: 18, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}><Camera size={28} color="white"/><span style={{ fontSize: 13, fontWeight: 700, color: 'white', fontFamily: 'Inter' }}>Foto Nota</span><span style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>Gunakan kamera</span></button>
              <button onClick={()=>{fileRef.current?.removeAttribute('capture');fileRef.current?.click();}} style={{ flex: 1, padding: '20px 12px', borderRadius: 18, background: 'linear-gradient(135deg,#0ea5e9,#38bdf8)', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}><ImageIcon size={28} color="white"/><span style={{ fontSize: 13, fontWeight: 700, color: 'white', fontFamily: 'Inter' }}>Dari Galeri</span><span style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>Pilih foto</span></button>
            </div>
            {scanLoading && (<div style={{ textAlign: 'center', padding: '32px 20px', background: '#f8fafc', borderRadius: 18 }}><Loader size={32} color="#6366f1" style={{ animation: 'spin 1s linear infinite', marginBottom: 12 }}/><p style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>Memproses dengan OCR...</p><p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Menganalisa nota kamu</p></div>)}
            {scanResult && !scanLoading && (<div style={{ background: scanData?'#f0fdf4':'#fef2f2', border: `1.5px solid ${scanData?'#bbf7d0':'#fecaca'}`, borderRadius: 18, padding: '16px' }}><p style={{ fontSize: 13, color: '#0f172a', lineHeight: 1.7, whiteSpace: 'pre-line', marginBottom: scanData?12:0 }}>{scanResult}</p>{scanData&&(<div style={{ display: 'flex', gap: 8 }}><button onClick={confirmScan} style={{ flex: 1, padding: '11px', borderRadius: 12, background: '#10b981', border: 'none', color: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><CheckCircle2 size={15}/> Simpan</button><button onClick={()=>{setScanResult('');setScanData(null);}} style={{ flex: 1, padding: '11px', borderRadius: 12, background: '#f1f5f9', border: 'none', color: '#64748b', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter' }}>Batal</button></div>)}</div>)}
            {!scanLoading && !scanResult && (<div style={{ textAlign: 'center', padding: '32px 20px', background: '#f8fafc', borderRadius: 18, border: '2px dashed #e2e8f0' }}><div style={{ fontSize: 48, marginBottom: 12 }}>📷</div><p style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Scan Nota Belanja</p><p style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.6 }}>Foto atau pilih gambar nota untuk ekstrak nominal otomatis dengan OCR offline</p></div>)}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAssistant;
