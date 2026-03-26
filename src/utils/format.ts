export const formatRupiah = (amount: number): string => {
  if (amount === 0) return 'Rp 0';
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) {
    return `Rp ${(abs / 1_000_000_000).toFixed(1).replace('.0', '')}M`;
  }
  if (abs >= 1_000_000) {
    return `Rp ${(abs / 1_000_000).toFixed(1).replace('.0', '')}jt`;
  }
  return `Rp ${abs.toLocaleString('id-ID')}`;
};

export const formatRupiahFull = (amount: number): string => {
  return `Rp ${Math.abs(amount).toLocaleString('id-ID')}`;
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatDateShort = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
};

export const formatMonth = (monthStr: string): string => {
  const [year, month] = monthStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  return `${months[parseInt(month) - 1]} ${year}`;
};

export const formatMonthFull = (monthStr: string): string => {
  const [year, month] = monthStr.split('-');
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  return `${months[parseInt(month) - 1]} ${year}`;
};

export const getCurrentMonth = (): string => {
  return new Date().toISOString().slice(0, 7);
};

export const groupByDate = <T extends { date: string }>(items: T[]): Record<string, T[]> => {
  return items.reduce((groups, item) => {
    const date = item.date.slice(0, 10);
    if (!groups[date]) groups[date] = [];
    groups[date].push(item);
    return groups;
  }, {} as Record<string, T[]>);
};

export const formatDateGroup = (dateStr: string): string => {
  const today     = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (dateStr === today)     return 'Hari Ini';
  if (dateStr === yesterday) return 'Kemarin';
  const date = new Date(dateStr);
  return date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
};

export const getDateLabel = (dateStr: string): string => {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (dateStr === today) return 'Hari Ini';
  if (dateStr === yesterday) return 'Kemarin';
  return formatDate(dateStr);
};

export const parseAmount = (value: string): number => {
  return parseInt(value.replace(/\D/g, '')) || 0;
};

export const formatInputAmount = (value: string): string => {
  const num = value.replace(/\D/g, '');
  if (!num) return '';
  return parseInt(num).toLocaleString('id-ID');
};
