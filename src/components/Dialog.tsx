import React from 'react';
import { AlertCircle, Trash2, CheckCircle2, Info } from 'lucide-react';

type DialogType = 'confirm' | 'alert' | 'success' | 'error';

interface DialogProps {
  type?: DialogType;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

const Dialog: React.FC<DialogProps> = ({
  type = 'confirm',
  title,
  message,
  confirmText,
  cancelText = 'Batal',
  onConfirm,
  onCancel,
}) => {
  const cfg = {
    confirm: { icon: <Trash2 size={22} color="#f5576c" />, iconBg: 'rgba(245,87,108,0.12)', confirmColor: 'linear-gradient(135deg,#f093fb,#f5576c)', confirmShadow: 'rgba(245,87,108,0.4)', defaultConfirm: 'Hapus' },
    alert:   { icon: <Info size={22} color="#6366f1" />,   iconBg: 'rgba(99,102,241,0.12)',  confirmColor: 'linear-gradient(135deg,#6366f1,#8b5cf6)', confirmShadow: 'rgba(99,102,241,0.4)',  defaultConfirm: 'OK' },
    success: { icon: <CheckCircle2 size={22} color="#43e97b" />, iconBg: 'rgba(67,233,123,0.12)', confirmColor: 'linear-gradient(135deg,#43e97b,#38f9d7)', confirmShadow: 'rgba(67,233,123,0.4)', defaultConfirm: 'OK' },
    error:   { icon: <AlertCircle size={22} color="#f5576c" />,  iconBg: 'rgba(245,87,108,0.12)', confirmColor: 'linear-gradient(135deg,#f093fb,#f5576c)', confirmShadow: 'rgba(245,87,108,0.4)', defaultConfirm: 'OK' },
  }[type];

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 24px' }}>
      {/* Backdrop */}
      <div onClick={onCancel || onConfirm} style={{ position: 'absolute', inset: 0, background: 'rgba(15,12,41,0.65)', backdropFilter: 'blur(6px)' }} />

      {/* Card */}
      <div className="anim-scale" style={{ position: 'relative', width: '100%', maxWidth: 320, background: 'white', borderRadius: 24, overflow: 'hidden', boxShadow: '0 24px 64px rgba(15,12,41,0.3)' }}>
        {/* Top accent */}
        <div style={{ height: 4, background: type === 'confirm' ? 'linear-gradient(90deg,#f093fb,#f5576c)' : type === 'success' ? 'linear-gradient(90deg,#43e97b,#38f9d7)' : 'linear-gradient(90deg,#6366f1,#8b5cf6)' }} />

        <div style={{ padding: '24px 24px 20px' }}>
          {/* Icon */}
          <div style={{ width: 52, height: 52, borderRadius: 16, background: cfg.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
            {cfg.icon}
          </div>

          {/* Title */}
          {title && <p style={{ fontSize: 16, fontWeight: 800, color: '#1e1b4b', marginBottom: 6 }}>{title}</p>}

          {/* Message */}
          <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.6, marginBottom: 24 }}>{message}</p>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            {(type === 'confirm') && (
              <button onClick={onCancel} style={{ flex: 1, padding: '12px', borderRadius: 14, background: '#f1f5f9', border: 'none', fontSize: 14, fontWeight: 600, color: '#64748b', cursor: 'pointer', fontFamily: 'Inter' }}>
                {cancelText}
              </button>
            )}
            <button onClick={onConfirm} style={{ flex: type === 'confirm' ? 1.5 : 1, padding: '12px', borderRadius: 14, border: 'none', background: cfg.confirmColor, fontSize: 14, fontWeight: 700, color: 'white', cursor: 'pointer', fontFamily: 'Inter', boxShadow: `0 6px 16px ${cfg.confirmShadow}` }}>
              {confirmText || cfg.defaultConfirm}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dialog;

/* ── Hook untuk pakai dialog ── */
export function useDialog() {
  const [dialog, setDialog] = React.useState<(DialogProps & { id: number }) | null>(null);

  const confirm = (message: string, title?: string): Promise<boolean> =>
    new Promise(resolve => {
      setDialog({ id: Date.now(), type: 'confirm', message, title, onConfirm: () => { setDialog(null); resolve(true); }, onCancel: () => { setDialog(null); resolve(false); } });
    });

  const alert = (message: string, type: DialogType = 'alert', title?: string): Promise<void> =>
    new Promise(resolve => {
      setDialog({ id: Date.now(), type, message, title, onConfirm: () => { setDialog(null); resolve(); } });
    });

  const node = dialog ? <Dialog key={dialog.id} {...dialog} /> : null;

  return { confirm, alert, node };
}
