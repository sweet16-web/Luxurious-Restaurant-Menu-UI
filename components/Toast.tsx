import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, X, Info, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  duration?: number;
}

interface ToastProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

const icons = {
  success: CheckCircle,
  error: X,
  info: Info,
  warning: AlertTriangle
};

const colors = {
  success: {
    bg: 'bg-green-600',
    border: 'border-green-500',
    text: 'text-green-100'
  },
  error: {
    bg: 'bg-red-600', 
    border: 'border-red-500',
    text: 'text-red-100'
  },
  info: {
    bg: 'bg-blue-600',
    border: 'border-blue-500', 
    text: 'text-blue-100'
  },
  warning: {
    bg: 'bg-yellow-600',
    border: 'border-yellow-500',
    text: 'text-yellow-100'
  }
};

function ToastComponent({ toast, onRemove }: ToastProps) {
  const Icon = icons[toast.type];
  const colorScheme = colors[toast.type];

  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, toast.duration || 5000);

    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onRemove]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 300, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.8 }}
      transition={{ duration: 0.3 }}
      className={`${colorScheme.bg} ${colorScheme.border} border-l-4 rounded-lg shadow-lg backdrop-blur-sm max-w-sm w-full overflow-hidden`}
    >
      <div className="p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <Icon className={`h-5 w-5 ${colorScheme.text}`} />
          </div>
          <div className="ml-3 flex-1">
            <p className={`font-medium ${colorScheme.text}`}>
              {toast.title}
            </p>
            <p className={`mt-1 text-sm ${colorScheme.text} opacity-90`}>
              {toast.message}
            </p>
          </div>
          <button
            onClick={() => onRemove(toast.id)}
            className={`ml-4 flex-shrink-0 ${colorScheme.text} hover:opacity-70 transition-opacity`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {/* Progress bar */}
      <motion.div
        className="h-1 bg-white/30"
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: toast.duration ? toast.duration / 1000 : 5, ease: "linear" }}
      />
    </motion.div>
  );
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed top-4 right-4 z-[100] space-y-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastComponent
            key={toast.id}
            toast={toast}
            onRemove={onRemove}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// Toast hook
export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { ...toast, id }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  return {
    toasts,
    addToast,
    removeToast
  };
}