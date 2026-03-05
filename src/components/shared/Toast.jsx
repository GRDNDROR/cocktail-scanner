import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const typeStyles = {
  success: { icon: CheckCircle, bg: 'bg-teal/20 border-teal/40', text: 'text-teal' },
  error: { icon: AlertCircle, bg: 'bg-red-500/20 border-red-500/40', text: 'text-red-400' },
  info: { icon: AlertCircle, bg: 'bg-gold/20 border-gold/40', text: 'text-gold' },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  return (
    <div className="fixed bottom-24 left-0 right-0 z-[60] flex flex-col items-center gap-2 pointer-events-none px-4">
      <AnimatePresence>
        {toasts.map((toast) => {
          const style = typeStyles[toast.type] || typeStyles.info;
          const Icon = style.icon;

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              className={`pointer-events-auto max-w-sm w-full ${style.bg} border rounded-xl px-4 py-3 flex items-center gap-3 shadow-lg`}
            >
              <Icon size={18} className={style.text} />
              <span className="text-sm text-primary flex-1">{toast.message}</span>
              <button
                onClick={() => dismissToast(toast.id)}
                className="text-secondary hover:text-primary p-1"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
