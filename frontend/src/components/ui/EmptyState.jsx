/**
 * Estado vacío con título, explicación y acción opcional (BR-17).
 * @param {{
 *   title: string,
 *   message?: string,
 *   action?: import("react").ReactNode,
 * }} props
 */
export default function EmptyState({ title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-6 py-12 text-center">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {message ? <p className="max-w-md text-sm text-muted-foreground">{message}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
