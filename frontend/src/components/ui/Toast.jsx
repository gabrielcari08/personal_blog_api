// Aviso temporal apilable. Componente presentacional: no conoce el contexto.
const TYPE_STYLES = {
  success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-100",
  error: "border-destructive/50 bg-destructive/15 text-destructive-foreground",
  info: "border-border bg-card text-card-foreground",
};

/**
 * Toast individual con mensaje y cierre manual opcional.
 * @param {{ type?: "success" | "error" | "info", message: string, onDismiss?: () => void }} props
 */
export default function Toast({ type = "info", message, onDismiss }) {
  const styles = TYPE_STYLES[type] ?? TYPE_STYLES.info;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`pointer-events-auto w-full max-w-sm animate-slide-in rounded-lg border px-4 py-3 text-sm shadow-lg ${styles}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 leading-relaxed break-words">{message}</p>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="-mr-1 shrink-0 rounded p-1 opacity-70 transition hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            ×
          </button>
        ) : null}
      </div>
    </div>
  );
}
