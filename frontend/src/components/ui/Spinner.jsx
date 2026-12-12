/**
 * Indicador de carga compartido; anuncia su etiqueta a lectores de pantalla.
 * @param {{ label?: string, className?: string }} props
 */
export default function Spinner({ label = "Loading...", className = "" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center gap-2 text-sm text-muted-foreground ${className}`.trim()}
    >
      <svg className="size-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
          className="opacity-25"
        />
        <path
          d="M4 12a8 8 0 0 1 8-8"
          stroke="currentColor"
          strokeWidth="4"
          className="opacity-75"
        />
      </svg>
      <span>{label}</span>
    </div>
  );
}
