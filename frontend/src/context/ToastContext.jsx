import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const TONE = {
  success: {
    icon: CheckCircle2,
    bar: 'bg-gold',
    iconClass: 'text-navy bg-gold/25',
  },
  error: {
    icon: AlertCircle,
    bar: 'bg-rose-500',
    iconClass: 'text-rose-600 bg-rose-50',
  },
  info: {
    icon: Info,
    bar: 'bg-royal',
    iconClass: 'text-royal bg-[#A66BFF]/15',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());
  const counter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const push = useCallback(
    (type, message, options = {}) => {
      counter.current += 1;
      const id = `toast-${counter.current}`;
      const toast = { id, type, message, title: options.title };
      setToasts((current) => [...current.slice(-3), toast]);
      const timer = setTimeout(() => dismiss(id), options.duration || 4500);
      timers.current.set(id, timer);
      return id;
    },
    [dismiss]
  );

  const toast = useMemo(
    () => ({
      success: (message, options) => push('success', message, options),
      error: (message, options) => push('error', message, { duration: 6000, ...options }),
      info: (message, options) => push('info', message, options),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
        aria-live="polite"
        role="status"
      >
        {toasts.map((item) => {
          const tone = TONE[item.type] || TONE.info;
          const Icon = tone.icon;
          return (
            <div
              key={item.id}
              className="pointer-events-auto relative overflow-hidden rounded-xl border border-line bg-[#242229] p-3.5 pr-10 shadow-lift animate-slide-in"
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${tone.bar}`} />
              <div className="flex items-start gap-3">
                <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${tone.iconClass}`}>
                  <Icon size={16} />
                </span>
                <div className="min-w-0">
                  {item.title ? (
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                  ) : null}
                  <p className="text-[13px] leading-snug text-muted">{item.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="absolute right-2.5 top-2.5 rounded-md p-1 text-muted transition hover:bg-[#A66BFF]/15 hover:text-[#C49BFF]"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
