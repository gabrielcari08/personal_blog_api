/**
 * Mensaje de error inline asociado a un campo (BR-4).
 * No renderiza nada si no hay mensaje.
 * @param {{ message?: string | null, id?: string }} props
 */
export default function FieldError({ message, id }) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} role="alert" className="mt-1 text-sm text-destructive">
      {message}
    </p>
  );
}
