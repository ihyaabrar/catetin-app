import React, { createContext, useContext, useState, useCallback } from 'react';
import Dialog from './Dialog';

type DialogType = 'confirm' | 'alert' | 'success' | 'error';

interface DialogState {
  id: number;
  type: DialogType;
  title?: string;
  message: string;
  confirmText?: string;
  resolve: (val: boolean) => void;
}

interface DialogContextType {
  confirm: (message: string, title?: string) => Promise<boolean>;
  alert: (message: string, type?: DialogType, title?: string) => Promise<void>;
}

const DialogContext = createContext<DialogContextType>({
  confirm: async () => false,
  alert: async () => {},
});

export const useAppDialog = () => useContext(DialogContext);

export const DialogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dialogs, setDialogs] = useState<DialogState[]>([]);

  const confirm = useCallback((message: string, title?: string): Promise<boolean> =>
    new Promise(resolve => {
      setDialogs(d => [...d, { id: Date.now(), type: 'confirm', message, title, resolve }]);
    }), []);

  const alert = useCallback((message: string, type: DialogType = 'alert', title?: string): Promise<void> =>
    new Promise(resolve => {
      setDialogs(d => [...d, { id: Date.now() + 1, type, message, title, resolve: () => resolve() }]);
    }), []);

  const close = (id: number, val: boolean) => {
    setDialogs(d => {
      const found = d.find(x => x.id === id);
      if (found) found.resolve(val);
      return d.filter(x => x.id !== id);
    });
  };

  return (
    <DialogContext.Provider value={{ confirm, alert }}>
      {children}
      {dialogs.map(d => (
        <Dialog
          key={d.id}
          type={d.type}
          title={d.title}
          message={d.message}
          confirmText={d.confirmText}
          onConfirm={() => close(d.id, true)}
          onCancel={() => close(d.id, false)}
        />
      ))}
    </DialogContext.Provider>
  );
};
