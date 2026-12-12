// Estilos base compartidos por todas las variantes del botón.
const BASE_CLASSES =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50";

// Cada variante aporta un conjunto de clases distinto (BR-15, tema oscuro).
const VARIANT_CLASSES = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
};

// Indicador de carga decorativo; su texto lo aporta el propio botón.
function ButtonSpinner() {
  return (
    <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
      <path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" strokeWidth="4" className="opacity-75" />
    </svg>
  );
}

/**
 * Botón con variantes, estado de carga y deshabilitado.
 * @param {{
 *   variant?: "primary" | "secondary" | "danger" | "ghost",
 *   loading?: boolean,
 *   disabled?: boolean,
 *   type?: "button" | "submit" | "reset",
 *   className?: string,
 *   children?: import("react").ReactNode,
 * } & import("react").ButtonHTMLAttributes<HTMLButtonElement>} props
 */
export default function Button({
  variant = "primary",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...rest
}) {
  const is_disabled = disabled || loading;
  const variant_classes = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary;

  return (
    <button
      type={type}
      disabled={is_disabled}
      aria-busy={loading || undefined}
      className={`${BASE_CLASSES} ${variant_classes} ${className}`.trim()}
      {...rest}
    >
      {loading ? <ButtonSpinner /> : null}
      {children}
    </button>
  );
}
