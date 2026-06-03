import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, CheckCircle, AlertCircle } from 'lucide-react';

export default function Toasts() {
  const { toasts } = useContext(CartContext);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2.5 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto flex items-center space-x-2.5 p-3.5 rounded-xl border shadow-lg backdrop-blur-md ${
              toast.type === 'error'
                ? 'bg-rose-950/80 border-rose-500/30 text-rose-300'
                : toast.type === 'info'
                ? 'bg-slate-900/80 border-orange-500/20 text-orange-300'
                : 'bg-slate-900/80 border-emerald-500/20 text-emerald-300'
            }`}
          >
            <div className="flex-shrink-0">
              {toast.type === 'error' ? (
                <AlertCircle size={16} />
              ) : toast.type === 'info' ? (
                <Info size={16} />
              ) : (
                <CheckCircle size={16} />
              )}
            </div>
            <p className="text-xs font-semibold tracking-wide leading-normal">
              {toast.message}
            </p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
