import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';
import { theme } from '../../theme';

const ToastContext = createContext(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const add = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
    return id;
  }, []);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message, type = 'success') => add(message, type),
    [add]
  );
  toast.success = (msg) => add(msg, 'success');
  toast.error = (msg) => add(msg, 'error');
  toast.warning = (msg) => add(msg, 'warning');

  return (
    <ToastContext.Provider value={{ toast, add, remove }}>
      {children}
      <ToastStack toasts={toasts} onRemove={remove} />
    </ToastContext.Provider>
  );
}

const icons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
};
const colors = {
  success: theme.colors.success[500],
  error: theme.colors.error[500],
  warning: theme.colors.warning[500],
};

function ToastStack({ toasts, onRemove }) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: theme.spacing[6],
        right: theme.spacing[6],
        zIndex: 10000,
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing[2],
        pointerEvents: 'none',
      }}
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: theme.spacing[2],
              padding: `${theme.spacing[3]} ${theme.spacing[4]}`,
              background: theme.dark.surface,
              borderRadius: theme.radii.md,
              boxShadow: theme.darkShadows.card,
              border: `1px solid ${theme.dark.border}`,
              borderLeft: `4px solid ${colors[t.type]}`,
              pointerEvents: 'auto',
              maxWidth: 360,
            }}
          >
            {React.createElement(icons[t.type], { size: 20, color: colors[t.type], style: { flexShrink: 0 } })}
            <span style={{ flex: 1, fontSize: theme.typography.fontSize.sm, color: theme.dark.text }}>
              {t.message}
            </span>
            <button
              type="button"
              onClick={() => onRemove(t.id)}
              style={{
                background: 'none',
                border: 'none',
                padding: 4,
                cursor: 'pointer',
                color: theme.dark.textMuted,
                display: 'flex',
              }}
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
