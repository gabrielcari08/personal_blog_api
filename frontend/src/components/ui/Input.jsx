import { useId } from "react";

import FieldError from "./FieldError.jsx";

// Clases base del input; el borde cambia cuando hay error.
const INPUT_CLASSES =
  "h-10 w-full rounded-md border bg-input px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Campo de texto con etiqueta y error inline (BR-4).
 * @param {{
 *   label?: string,
 *   error?: string | null,
 *   id?: string,
 *   className?: string,
 * } & import("react").InputHTMLAttributes<HTMLInputElement>} props
 */
export default function Input({ label, error, id, className = "", ...rest }) {
  const generated_id = useId();
  const input_id = id ?? generated_id;
  const error_id = `${input_id}-error`;
  const error_classes = error
    ? "border-destructive focus-visible:ring-destructive"
    : "border-border";

  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={input_id} className="mb-1.5 block text-sm font-medium text-foreground">
          {label}
        </label>
      ) : null}
      <input
        id={input_id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? error_id : undefined}
        className={`${INPUT_CLASSES} ${error_classes} ${className}`.trim()}
        {...rest}
      />
      <FieldError id={error_id} message={error} />
    </div>
  );
}
