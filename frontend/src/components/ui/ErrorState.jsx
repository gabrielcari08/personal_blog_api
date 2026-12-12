import Button from "./Button.jsx";

/**
 * Estado de error con mensaje no técnico y reintento opcional (BR-18).
 * Acepta `action` para personalizar el control o `onRetry` para un botón estándar.
 * @param {{
 *   title?: string,
 *   message?: string,
 *   action?: import("react").ReactNode,
 *   onRetry?: () => void,
 *   retryLabel?: string,
 * }} props
 */
export default function ErrorState({
  title = "Something went wrong",
  message,
  action,
  onRetry,
  retryLabel = "Try again",
}) {
  const rendered_action =
    action ??
    (onRetry ? (
      <Button variant="secondary" onClick={onRetry}>
        {retryLabel}
      </Button>
    ) : null);

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-6 py-12 text-center"
    >
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {message ? <p className="max-w-md text-sm text-muted-foreground">{message}</p> : null}
      {rendered_action ? <div className="mt-2">{rendered_action}</div> : null}
    </div>
  );
}
