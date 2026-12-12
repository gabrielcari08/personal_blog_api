import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Toast from "../components/ui/Toast.jsx";

// Duración por defecto de cada aviso.
const DEFAULT_DURATION_MS = 4000;

// Identificador incremental usado como clave de React.
let next_id = 1;

const ToastContext = createContext(null);

/**
 * Provee la API `showToast` y renderiza la región apilada de avisos.
 * @param {{ children: import("react").ReactNode }} props
 */
export function ToastProvider({ children }) {
  const [toasts, set_toasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    set_toasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = "info", message, duration = DEFAULT_DURATION_MS } = {}) => {
      if (!message) {
        return null;
      }

      const id = next_id++;
      set_toasts((current) => [...current, { id, type, message }]);

      // Auto-cierre con un temporizador simple, independiente de cualquier UI.
      if (duration > 0) {
        const timer = setTimeout(() => dismiss(id), duration);
        timers.current.set(id, timer);
      }

      return id;
    },
    [dismiss],
  );

  // Limpia los temporizadores pendientes al desmontar el provider.
  useEffect(() => {
    const active_timers = timers.current;
    return () => {
      for (const timer of active_timers.values()) {
        clearTimeout(timer);
      }
      active_timers.clear();
    };
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="region"
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6"
      >
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            type={toast.type}
            message={toast.message}
            onDismiss={() => dismiss(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// Hook de acceso al contexto. Convive con el provider por cohesión del módulo.
// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider.");
  }
  return context;
}
