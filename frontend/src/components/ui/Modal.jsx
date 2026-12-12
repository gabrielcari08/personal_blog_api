import { useEffect, useId } from "react";

/**
 * Modal genérico y accesible (disponible para uso futuro; el borrado no lo usa, BR-11).
 * Cierra con el botón, con el fondo o con la tecla Escape.
 * @param {{
 *   open: boolean,
 *   title?: string,
 *   onClose?: () => void,
 *   children?: import("react").ReactNode,
 *   footer?: import("react").ReactNode,
 * }} props
 */
export default function Modal({ open, title, onClose, children, footer }) {
  const title_id = useId();

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    // Cierra el modal al pulsar Escape mientras está abierto.
    function handle_key_down(event) {
      if (event.key === "Escape") {
        onClose?.();
      }
    }

    window.addEventListener("keydown", handle_key_down);
    return () => window.removeEventListener("keydown", handle_key_down);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  function handle_overlay_click(event) {
    // Solo cierra cuando el clic ocurre fuera del contenido del diálogo.
    if (event.target === event.currentTarget) {
      onClose?.();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={handle_overlay_click}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? title_id : undefined}
        className="w-full max-w-lg rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          {title ? (
            <h2 id={title_id} className="text-lg font-semibold">
              {title}
            </h2>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              ×
            </span>
          </button>
        </div>
        <div className="text-sm text-muted-foreground">{children}</div>
        {footer ? <div className="mt-6 flex justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  );
}
