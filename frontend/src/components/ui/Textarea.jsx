import { useId } from "react";

import FieldError from "./FieldError.jsx";

// Clases base del textarea; el borde cambia cuando hay error.
const TEXTAREA_CLASSES =
  "min-h-24 w-full rounded-md border bg-input px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Área de texto con etiqueta y error inline (BR-4).
 * @param {{
 *   label?: string,
 *   error?: string | null,
 *   id?: string,
 *   className?: string,
 * } & import("react").TextareaHTMLAttributes<HTMLTextAreaElement>} props
 */
export default function Textarea({ label, error, id, className = "", rows = 6, ...rest }) {
  const generated_id = useId();
  const textarea_id = id ?? generated_id;
  const error_id = `${textarea_id}-error`;
  const error_classes = error
    ? "border-destructive focus-visible:ring-destructive"
    : "border-border";

  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={textarea_id} className="mb-1.5 block text-sm font-medium text-foreground">
          {label}
        </label>
      ) : null}
      <textarea
        id={textarea_id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? error_id : undefined}
        className={`${TEXTAREA_CLASSES} ${error_classes} ${className}`.trim()}
        {...rest}
      />
      <FieldError id={error_id} message={error} />
    </div>
  );
}
